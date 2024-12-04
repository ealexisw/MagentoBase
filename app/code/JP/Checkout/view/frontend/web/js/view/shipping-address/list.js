/**
 * Copyright © Magento, Inc. All rights reserved.
 * See COPYING.txt for license details.
 */


define([
    'ko',
    'jquery',
    'mageUtils',
    'uiComponent',
    'uiRegistry',
    'uiLayout',
    'Magento_Customer/js/model/address-list',
    'mage/translate',
    'Magento_Customer/js/model/customer',
    'Magento_Checkout/js/action/select-shipping-address',
    'Magento_Checkout/js/checkout-data',
    'Magento_Checkout/js/model/quote'
], function (ko, $, utils, Component, registry, layout, addressList, $t, customer, selectShippingAddressAction, checkoutData, quote) {
    'use strict';

    var newAddressOption = {
            /**
             * Get new address label
             * @returns {String}
             */
            getAddressInline: function () {
                return $t('New Address');
            },
            customerAddressId: null
        },
        addressOptions = addressList().filter(function (address) {
            return address.getType() === 'customer-address';
        }),
        addressDefaultIndex = addressOptions.findIndex(function (address) {
            return address.isDefaultShipping();
        });

    var defaultRendererTemplate = {
        parent: '${ $.$data.parentName }',
        name: '${ $.$data.name }',
        component: 'Magento_Checkout/js/view/shipping-address/address-renderer/default',
        provider: 'checkoutProvider'
    };

    return Component.extend({
        defaults: {
            template: 'JP_Checkout/shipping-address/list',
            visible: addressList().length > 0,
            selectedAddress: null,
            isNewAddressSelected: false,
            isNewAddressAdded: false,
            addressOptions: addressOptions,
            rendererTemplates: [],
            exports: {
                selectedAddress: '${ $.parentName }:selectedAddress'
            },
            links: {
                isNewAddressAdded: '${ $.parentName }:isNewAddressAdded'
            }
        },
        /** @inheritdoc */
        initialize: function () {
            this._super();
            quote.shippingAddress.subscribe(function (address) {
                this.createRendererComponent(address);
            }, this);

            return this;
        },
        /**
         * @returns {Object} Chainable.
         */
        initConfig: function () {
            this._super();
            this.addressOptions.push(newAddressOption);
            this.rendererComponents = {};
            return this;
        },
        /**
         * @return {exports.initObservable}
         */
        initObservable: function () {
            this._super()
                .observe('selectedAddress isNewAddressSelected isAddressSelected isNewAddressAdded')
                .observe({
                    isNewAddressSelected: !customer.isLoggedIn() || !addressOptions.length,
                    selectedAddress: this.addressOptions[addressDefaultIndex],
                    isAddressSelected: false,
                    isNewAddressAdded: false
                });
            this.isNewAddressAdded(false);
            return this;
        },
        /**
         * @param {Object} address
         * @return {*}
         */
        addressOptionsText: function (address) {
            return address.getAddressInline();
        },
        /**
         * @param {Object} address
         */
        onAddressChange: function (address) {
            var shipping = registry.get("checkout.steps.shipping-step.shippingAddress");
            if(address === newAddressOption){
                this.isNewAddressSelected(true);
                //this.isAddressSelected(false);
                shipping.showFormPopUp();
            }else{
                this.isNewAddressSelected(false);
                //this.isAddressSelected(true);
                selectShippingAddressAction(address);
                checkoutData.setSelectedShippingAddress(address.getKey());
            }
        },
        /**
         * @param addressSelected
         */
        createRendererComponent: function (addressSelected) {
            var rendererTemplate, templateData, rendererComponent;
            $.each(this.rendererComponents, function (index, component) {
                component.visible(false);
            });
            if (this.rendererComponents[addressSelected.getType()]) {
                this.rendererComponents[addressSelected.getType()].address(addressSelected);
                this.rendererComponents[addressSelected.getType()].visible(true);
            } else {
                rendererTemplate = addressSelected.getType() != undefined &&
                this.rendererTemplates[addressSelected.getType()] != undefined ? //eslint-disable-line eqeqeq
                    utils.extend({}, defaultRendererTemplate, this.rendererTemplates[addressSelected.getType()]) :
                    defaultRendererTemplate;
                templateData = {
                    parentName: this.name,
                    name: addressSelected.getType()
                };
                rendererComponent = utils.template(rendererTemplate, templateData);
                utils.extend(
                    rendererComponent,
                    {
                        template: 'JP_Checkout/shipping-address/address-renderer/default',
                        address: ko.observable(addressSelected),
                        visible: ko.observable(true)
                    }
                );
                layout([rendererComponent]);
                this.rendererComponents[addressSelected.getType()] = rendererComponent;
            }
        }
    });
});
