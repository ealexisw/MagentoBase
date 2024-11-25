define([
    'ko',
    'uiComponent'
], function (
    ko,
    Component
) {
    'use strict';

    return Component.extend({
        defaults: {
            template: 'WolfSellers_Cart/dynamic/dynamicTemplate'
        },

        /**
         * get product name with uiDynamicComponent name
         * @returns {*}
         */
        getProductName: function () {
            return this.productName() + this.name;
        }

    });
})
