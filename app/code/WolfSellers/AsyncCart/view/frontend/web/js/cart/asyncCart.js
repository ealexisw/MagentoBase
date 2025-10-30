    define([
        'jquery',
        'mage/url',
        'Magento_Customer/js/customer-data',
        'Magento_Checkout/js/action/get-totals',
        'Magento_Ui/js/modal/confirm',
        'mage/translate',
        'jquery-ui-modules/widget'
    ], function (
        $,
        urlBuilder,
        customerData,
        getTotalsAction,
        confirm,
        $t
    ) {
        'use strict';

        $.widget("wolfSellers.asyncCart", {
            options: {
                selectorQtyInput:'.cart-item-qty',
                selectorIncreaseBtn:'.action-more',
                selectorDecreaseBtn:'.action-less',
                selectorDeleteBtn: '#action-delete',
                step: 1,
                minQty: 1,
                maxQty: null,
                debounceMs: 450,
                qty:'',
                oldValueQty:'',
            },
            _create: function () {
                var self = this;

                this.elems = {
                    $qty: this.element.find(this.options.selectorQtyInput),
                    $inc: this.element.find(this.options.selectorIncreaseBtn),
                    $dec: this.element.find(this.options.selectorDecreaseBtn),
                };
                this.elems.$item_id = this.elems.$qty.data('cart-item-quote-id');
                this.elems.$delete = $(this.options.selectorDeleteBtn).children('.action-delete');
                var $form = $('#form-validate');
                if ($form.length) {
                    $form.validation();
                }
                $(document).on(' change blur', this.options.selectorQtyInput, function () {
                    const $input = $(this);
                    var qty = $input.val();

                    if (qty < 1 || qty === '') {
                        $input.val(1);
                        self._validateQty($(this));
                        return;
                    }

                    self._validateQty($(this));
                }).on('keyup', this.options.selectorQtyInput, function () {
                    var qty = $(this).val();
                    $(this).val(qty.replace(/[^\d]/g, ''));
                });
                        this._hydrateConstraintsFromInput();
                        this._bind();
            },
            /**
             * Get input qty
             * @private
             */
            _validateQty: function ($input) {
                if (!$input.data('mageValidation')) {
                    $input.validation();
                }
                if (!$input.validation('isValid')) {
                    return
                }
                $input.validation('clearError');
                return
            },
            /**
             * Get options from input qty to initialize some behaviours
             * @private
             */
            _hydrateConstraintsFromInput: function () {
                var input = this.elems.$qty.get(0);
                if (!input) return;
                var stepAttr = parseFloat(input.getAttribute('step'));
                var minAttr = parseFloat(input.getAttribute('min'));
                var maxAttr = parseFloat(input.getAttribute('max'));
                var val = parseFloat(input.getAttribute('value'));
                if (!isNaN(stepAttr) && stepAttr > 0) this.options.step = stepAttr;
                if (!isNaN(minAttr)) this.options.minQty = minAttr;
                if (!isNaN(maxAttr)) this.options.maxQty = maxAttr;
                if (!isNaN(val)){
                    this.options.oldValueQty = val;
                    this.options.qty = val;
                }
            },
            /**
             * Handler qty events
             * @private
             */
            _bind: function () {
                var self = this;
                this._on(this.elems.$inc, {
                    click: function (e) {
                        e.preventDefault();
                        self._adjustQtyBy(+1)
                        self._validateQty(self.elems.$qty);

                    }
                });
                this._on(this.elems.$dec, {
                    click: function (e) {
                        e.preventDefault();
                        self._adjustQtyBy(-1)
                        self._validateQty(self.elems.$qty);

                    }
                });
                this._on(this.elems.$qty, {
                    input: this._debounced(function () { self._adjustQtyFromInput(); }),
                    blur: function () { self._adjustQtyFromInput(); },
                    keydown: function (e) {
                        if (e.key === 'Enter') { e.preventDefault(); self._adjustQtyFromInput(); }
                        if (e.key === 'ArrowUp') { e.preventDefault(); self._adjustQtyBy(+1); }
                        if (e.key === 'ArrowDown') { e.preventDefault(); self._adjustQtyBy(-1); }
                    }
                });
                this._on(this.elems.$delete, {
                click: function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        self._deleteItem();
                }
                });
            },
            /**
             * Debounce to prevent too much request to server
             * @param fn
             * @returns {(function(): void)|*}
             * @private
             */
            _debounced: function (fn) {
                var timer, wait = this.options.debounceMs;
                return function () {
                    clearTimeout(timer);
                    timer = setTimeout(fn, wait);
                };
            },
            /**
             *Adjust QTY by sign
            * @param sign
            * @private
            */
            _adjustQtyBy: function (sign) {
                var val = parseFloat(this.elems.$qty.val()) || 0;
                var next = val + sign * this.options.step;
                if(val === next){
                    return;
                }
                this._setQtyAndUpdate(next);
            },

            /**
             * Adjust QTY from input
             * @private
             */
            _adjustQtyFromInput: function () {
                var val = parseFloat(this.elems.$qty.val());
                if (isNaN(val)) return;
                this._validateQty(this.elems.$qty);
                this._setQtyAndUpdate(val);
            },
            /**
            * remove item at server side
            */
            _deleteItem: function () {
                var url = urlBuilder.build("checkout/sidebar/removeItem");
                var formKey = $.mage.cookies.get("form_key");
                var isDeleteItem= true
                var payload = {
                    'item_id':parseInt(this.elems.$item_id),
                    'form_key': formKey
                }
                this._ajaxSender(payload, url,isDeleteItem);
            },
            /**
             * Set new QTY and prepare and call update async
             * @param qty
             * @private
             */
            _setQtyAndUpdate: function (qty) {
                if (qty === 0 ){
                    return;
                }
                qty = this._rangeMinMax(this._normalize(qty));
                if(qty === this.options.qty){
                    this.elems.$qty.val(this.options.qty);
                    this.options.qty = qty;
                    return;
                }
                this.elems.$qty.val(qty);
                this.options.qty = qty;
                var url = urlBuilder.build('checkout/sidebar/updateItemQty');
                var formKey = $.mage.cookies.get('form_key');
                var payload = {
                    "item_id": parseInt(this.elems.$item_id),
                    "item_qty": this.options.qty,
                    "form_key": formKey
                };
                this._setLoading(true);
                this._ajaxSender(payload, url);
            },
            /**
             * send ajax with the payload to handle item quantity
             * @param payload
             * @param url
             */
            _ajaxSender: function (payload, url,isDeleteItem) {
                $.ajax({
                    url: url,
                    data: payload,
                    type: 'post',
                    dataType: 'json',
                    context: this,

                    /** @inheritdoc */
                    beforeSend: function () {
                        $(document.body).trigger('processStart');
                    },

                    /** @inheritdoc */
                    complete: function () {
                        $(document.body).trigger('processStop');
                    }
                })
                    .done(function (response) {
                        if (response.success){
                            var sections = ['cart'];
                            customerData.reload(sections, true);
                            var deferred = $.Deferred();
                            getTotalsAction([], deferred);
                            this.options.oldValueQty = this.options.qty;
                            if(isDeleteItem){
                                $('#' + payload.item_id).remove();
                                    if ($('#shopping-cart-table tbody tr').length === 0) {
                                        location.reload();
                                    }
                            }
                        }else{
                            confirm({
                                title: $t('Atención'),
                                content: response.error_message || $t('No se pudo actualizar el carrito.'),
                                actions: {
                                    confirm: function () {
                                    },
                                    cancel: function () {}
                                },
                                buttons: [{
                                    text: 'Ok',
                                    class: 'action-primary action-accept',
                                    click: function () {
                                        this.closeModal(true);
                                    }
                                }]
                            });
                            this.elems.$qty.val(this.options.oldValueQty);
                            this.options.qty = this.options.oldValueQty;
                        }
                        this._setLoading(false);
                    })
                    .fail(function () {
                        this._setLoading(false);
                    });
            },
            /**
             * Normalize QTY validating steps
             * @param qty
             * @returns {number}
             * @private
             */
            _normalize: function (qty) {
                var step = this.options.step;
                if (step > 0) {
                    qty = Math.round(qty / step) * step; // respeta múltiplos del step
                }
                return qty;
            },
            /**
             * Validate Min & Max range
             * @param qty
             * @returns {number}
             * @private
             */
            _rangeMinMax: function(qty) {
                var opt = this.options;
                if (opt.minQty != null) qty = Math.max(qty, opt.minQty);
                if (opt.maxQty != null) qty = Math.min(qty, opt.maxQty);
                // evita negativos raros
                if (qty < 0) qty = 0;
                return qty;
            },
            /**
             * Set Loader to prevent user set multiple events
             * @param isLoading
             * @private
             */
            _setLoading: function (isLoading) {
                this._loading = !!isLoading;
                this.element.toggleClass('is-loading', this._loading);
                this.elems.$qty.prop('disabled', this._loading);
                this.elems.$inc.prop('disabled', this._loading);
                this.elems.$dec.prop('disabled', this._loading);
                if (this._loading && document.activeElement === this.elems.$qty[0]) {
                    this.elems.$qty.blur(); // quita foco para que no capture flechas
                }
            }

        });

        return $.wolfSellers.asyncCart;
    });
