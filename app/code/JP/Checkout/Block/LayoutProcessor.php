<?php
/**
 * Created by.
 * User: JP <patinogutierrez@icloud.com>
 * Date: 2024-11-25
 */

namespace JP\Checkout\Block;

use Magento\Checkout\Block\Checkout\LayoutProcessorInterface;

class LayoutProcessor implements LayoutProcessorInterface
{

    /**
     * @inheritDoc
     */
    public function process($jsLayout): array
    {
        if (isset($jsLayout['components']['checkout']['children']['steps']['children']['shipping-step']
            ['children']['shippingAddress']['children']['address-list'])) {

            $jsLayout['components']['checkout']['children']['steps']['children']
            ['shipping-step']['children']['shippingAddress']['children']['address-list']['component'] = "JP_Checkout/js/view/shipping-address/list";
        }

        return $jsLayout;
    }
}
