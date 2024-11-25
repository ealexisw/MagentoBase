define([
    'jquery',
    'ko',
    'Magento_Ui/js/form/element/abstract',
    'Magento_Customer/js/customer-data',
    'Magento_Checkout/js/action/get-totals'
], function (
    $,
    ko,
    inputComponent,
    customerData,
    getTotalsAction
) {
    'use strict';

    return inputComponent.extend({
        defaults: {
            template: 'WolfSellers_Cart/quantityManager',
            itemDataQtyInfo:[]
        },
        initialize: function () {
            this._super();
            return this;
        },
        initObservable: function () {
            this._super()
                .observe({
                    itemDataQtyInfo : this.itemDataQtyInfo
                });
            return this;
        },

        clearCartItems: function () {
            var guestCartId = this.source.guestCartId;
            $.ajax({
                url: 'http://jsteam.local/graphql',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    //'Authorization': ''
                },
                data: JSON.stringify({
                    query: `
                      mutation clearCart($uid: ID!) {
                        clearCart(input: { uid: $uid }) {
                          cart {
                            items {
                              id
                              product {
                                name
                              }
                              quantity
                            }
                          }
                          errors {
                            message
                          }
                        }
                      }
                    `,
                    variables: {
                        "uid": guestCartId
                    }
                }),
                success: function(data) {
                    console.log(data);
                    //standard update cart
                    var sections = ['cart', 'cart-sidebar', 'checkout'];
                    customerData.invalidate(sections);
                    customerData.reload(sections, true);

                    /* standard Totals summary reloading */
                    var deferred = $.Deferred();
                    getTotalsAction([], deferred);
                },
                error: function(error) {
                    console.error('Error:', error);
                }
            });
        },
        removeItem: function () {
            var guestCartId = this.source.guestCartId;
            console.log("remove Item");
            $.ajax({
                url: 'http://jsteam.local/graphql',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    //'Authorization': ''
                },
                data: JSON.stringify({
                    query: `
                      mutation clearCustomerCart($cartUid: cartUid!) {
                      clearCustomerCart(cartUid: $cartUid) {
                        cart {
                          items {
                              id
                              product {
                                name
                              }
                              quantity
                            }
                        }
                        status
                      }
                    }
                    `,
                    variables: {
                        "cartUid": guestCartId
                    }
                }),
                success: function(data) {
                    console.log(data);
                    //standard update cart
                    var sections = ['cart', 'cart-sidebar', 'checkout'];
                    customerData.invalidate(sections);
                    customerData.reload(sections, true);

                    /* standard Totals summary reloading */
                    var deferred = $.Deferred();
                    getTotalsAction([], deferred);
                },
                error: function(error) {
                    console.error('Error:', error);
                }
            });
        }
    });
});
