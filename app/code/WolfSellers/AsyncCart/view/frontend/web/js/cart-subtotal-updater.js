define([
    'jquery',
    'Magento_Checkout/js/model/quote'
], function (
    $,
    quote
) {
    'use strict';

    /**
     * Render subtotal updated by item
     * @param item
     */
    function renderSubtotal(item){
        var item_id = getItemAttr(item, 'item_id');
        var subtotal = $("#subtotal-" + item_id);
        var itemPriceIncludeTax = $("#cart-price-" + item_id).hasClass("price-including-tax");
        var hasStrong = subtotal.hasClass('strong')
        var templatePrice;
        var { intPrice, fracPrice } = splitPriceFromItem(item, itemPriceIncludeTax);

        if (hasStrong){
            templatePrice = `<strong><span class="price updated"> $${intPrice} .</span><sup> ${fracPrice} </sup></strong>`;
        }else{
            templatePrice = `<span class="price updated"> $${intPrice} .</span> <sup> ${fracPrice} </sup>`;
        }
        subtotal.html(templatePrice);
    }

    /**
     * get Item attribute by name
     * @param item
     * @param attr
     * @returns {*|string}
     */
    function getItemAttr(item, attr){
        return item && Object.prototype.hasOwnProperty.call(item, attr)
            ? item[attr]
            : '';
    }

    /**
     * split price by item and considering incl o excl tax
     * @param item
     * @param includeTax
     * @returns {{amount: number, intPrice: string, fracPrice: string}}
     */
    function splitPriceFromItem(item, includeTax) {
        var key = includeTax ? 'row_total_incl_tax' : 'row_total';
        var amount = Number(getItemAttr(item, key) ?? 0);
        var [intPrice, fracPrice] = amount.toFixed(2).split('.'); // "7999.99" -> ["7999","99"]
        return { amount, intPrice, fracPrice };
    }

    return function () {
        quote.totals.subscribe(function (totals) {
            var items = totals?.items ?? [];
            for (const item of items){
                renderSubtotal(item);
            }
        }, this);
    }
})
