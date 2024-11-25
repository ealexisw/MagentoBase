<?php

namespace WolfSellers\Cart\Block\Cart;

use Magento\Checkout\Block\Checkout\LayoutProcessorInterface;
use Magento\Checkout\Model\Cart;
use Magento\Catalog\Helper\Image;
use Magento\Customer\Model\Session as CustomerSession;
use Magento\Framework\Exception\AuthenticationException;
use Magento\Integration\Model\CustomerTokenService;
use Magento\Quote\Api\CartManagementInterface;
use Magento\Quote\Model\GuestCart\GuestCartManagement;

class LayoutProcessor implements LayoutProcessorInterface
{
    /**
     * @var Cart
     */
    protected Cart $cart;
    /**
     * @var Image
     */
    protected Image $imageHelper;
    /**
     * @var CustomerSession
     */
    protected CustomerSession $customerSession;
    /**
     * @var CustomerTokenService
     */
    protected CustomerTokenService $customerTokenService;
    /**
     * @var GuestCartManagement
     */
    protected GuestCartManagement $guestCartManagement;


    /**
     * @param Cart $cart
     * @param Image $imageHelper
     * @param CustomerSession $customerSession
     * @param CustomerTokenService $customerTokenService
     * @param GuestCartManagement $guestCartManagement
     */
    public function __construct(
        Cart $cart,
        Image $imageHelper,
        CustomerSession $customerSession,
        CustomerTokenService $customerTokenService,
        GuestCartManagement $guestCartManagement
    ) {
        $this->cart = $cart;
        $this->imageHelper = $imageHelper;
        $this->customerSession = $customerSession;
        $this->customerTokenService = $customerTokenService;
        $this->guestCartManagement = $guestCartManagement;
    }

    /**
     * @inheritDoc
     * @throws AuthenticationException
     */
    public function process($jsLayout): array
    {
        if (isset($jsLayout['components']['uiCart'])){
            $cartProvider = [
                'component' => 'uiComponent',
                'displayArea' => 'cartProvider'
            ];
            $simplifyCart = [
                'component' => 'WolfSellers_Cart/js/view/simplifyCart',
                'displayArea' => 'simplifyCart'
            ];
            $itemDefaultBase = [
                'component' => 'uiComponent',
                'displayArea' => 'itemDefault',
                'provider' => 'cartProvider'
            ];
            $quantityManager= [
                'component' => 'uiComponent',
                'displayArea' => 'quantityManager'
            ];
            $jsLayout['components']['cartProvider'] = $cartProvider;
            $jsLayout['components']['uiCart']['children']['simplifyCart'] = $simplifyCart;
            $jsLayout['components']['uiCart']['children']['itemDefault'] = $itemDefaultBase;

            if ($this->customerSession->isLoggedIn()) {
                // Usuario autenticado: Genera el token del cliente
                $customerId = $this->customerSession->getCustomerId();
                $token = $this->customerTokenService->createCustomerAccessToken($customerId);
                $jsLayout['components']['cartProvider']['config']['customerToken'] = $token;
            } else {
                // Usuario invitado: Crea un cartId para invitados
                $guestCartId = $this->guestCartManagement->createEmptyCart();
                $jsLayout['components']['cartProvider']['config']['guestCartId'] = $guestCartId;
            }



            foreach ($this->cart->getQuote()->getAllVisibleItems() as $item) {
                $product = $item->getProduct();
                $jsLayout['components']['uiCart']['children']['itemDefault']['children']['item-'.$product->getSku()] = [
                    'component' => 'WolfSellers_Cart/js/view/itemDefault',
                    'displayArea' => 'item-'.$product->getSku(),
                        'config' => [
                            'itemData' => [
                                'id' => $product->getId(),
                                'name' => $product->getName(),
                                'sku' => $product->getSku(),
                                'thumbnail' => $this->imageHelper->init($product, 'product_thumbnail_image')->getUrl(),
                                'qty' => $item->getQty(),
                                'price' => $item->getPrice()
                            ]
                        ]
                ];
                $jsLayout['components']['uiCart']['children']['itemDefault']['children']['item-'.$product->getSku()]['children']['quantityManager'] = $quantityManager;
                $jsLayout['components']['uiCart']['children']['itemDefault']['children']['item-'.$product->getSku()]['children']['quantityManager']['children'][] = [
                    'component' => 'WolfSellers_Cart/js/view/quantityManager',
                    'displayArea' => 'quantityManager-'.$product->getSku(),
                    'provider' => 'cartProvider',
                    'config' => [
                        'itemDataQtyInfo' => [
                            'id' => $product->getId(),
                            'sku' => $product->getSku(),
                            'qty' => $item->getQty()
                        ]
                    ]
                ];
            }
        }
        return $jsLayout;
    }
}
