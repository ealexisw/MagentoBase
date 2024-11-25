define([
    'Magento_Ui/js/form/element/single-checkbox'
], function (
    Component
) {
    'use strict';

    return Component.extend({
        defaults:{
            prefer: "toggle",
            valueMap: {
                false: false,
                true: true
            },
            label: "Carrito SimplificaDO"
        },
        toggleLabels: {
          'on': "Carrito Simplificado",
          'off': "Carrito Simplificado"
        },
        initialize: function () {
          this._super();
          return this;
        },
        initConfig: function () {
            this._super();
            return this;
        }
    });
})
