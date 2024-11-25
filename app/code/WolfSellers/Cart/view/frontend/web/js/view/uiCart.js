define([
    'uiComponent',
    'ko',
    'mageUtils',
    'uiLayout'
], function (Component, ko, utils, layout) {
    'use strict';

    var defaultRendererTemplate = {
        parent: '${ $.$data.parentName }',
        name: '${ $.$data.name }',
        component: 'WolfSellers_Cart/js/view/dynamic/uiDynamicComponent', //uiComponent content data
    };

    return Component.extend({
        defaults: {
            template: 'WolfSellers_Cart/uiCart'
        },

        //btnText: ko.observable("Clickeame!"),
        //indice: ko.observable(0), //number of uiDynamicallyComponents created

        /** @inheritDoc */
        initialize: function () {
            this._super();
            console.log('uiCart');
        },

        /** @inheritDoc
        initConfig: function () {
            this._super();
            //controls the uiDynamicComponent list
            this.componentList = [];
            return this;
        },

        /**
         * creates a new uiComponent Dynamically

        addNewUiComponent: function () {
            var indexValue = this.createRendererComponent();
            if (indexValue > this.indice()){
                this.indice(indexValue);
            }
            console.log("creates the númber " + indexValue + " component dynamically");
        },
        /**
         * creates uiDynamicComponents
         * @returns {*}

        createRendererComponent: function () {
            var rendererTemplate, templateData, rendererComponent;
            //Validate if the uiComponent index exist
            if(this.indice() in this.componentList){
                //Example of modify data from an existing uiDynamicComponent
                this.componentList[this.indice()].productName('other new name');
                return this.indice();
            }else{
                //uiComponent default values using as template for create new ones
                rendererTemplate = defaultRendererTemplate;
                //Object to add data to uiComponent template
                templateData = {
                    parentName: this.name,
                    name: this.indice()
                };
                //create a dynamic uiComponent
                rendererComponent = utils.template(rendererTemplate, templateData);
                //change or add data to the new dynamic uiComponent
                utils.extend(rendererComponent, {
                    //some observables value
                    productName: ko.observable('short sku')
                });
                //Add uiComponent to the front view
                layout([rendererComponent]);
                //update the list of uiComponents created dynamically
                this.componentList[this.indice()] = rendererComponent;
                return this.indice() + 1;
            }
        }
            */
    });
});
