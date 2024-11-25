define([
    'ko',
    'uiComponent'
], function (
    ko,
    uiComponent
) {
    'use strict';

    return uiComponent.extend({
        defaults: {
            template: 'WolfSellers_Cart/itemDefault',
            itemData: [],
            imports:{
                isSimplifiedCart: 'uiCart.simplifyCart:value'
            }
        },
        isSimplifiedCart:ko.observable(),

        initialize: function () {
            this._super();
            return this;
        },
        initObservable: function () {
            this._super()
                .observe({
                    itemData : this.itemData
                });
            this.quantityManagerRegion = ko.computed(function () {
                return 'quantityManager-' + this.itemData().id;
            }, this);
            return this;
        },
    });
});
