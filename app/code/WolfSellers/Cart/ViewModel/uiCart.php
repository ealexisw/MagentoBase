<?php

namespace WolfSellers\Cart\ViewModel;

use Magento\Framework\Serialize\Serializer\Json;
use Magento\Framework\View\Layout\ProcessorInterface;
use Magento\Framework\View\Element\Block\ArgumentInterface;
use \Magento\Framework\Serialize\SerializerInterface;

class uiCart implements ArgumentInterface
{
    /**
     * @var array
     */
    protected array $jsLayout;
    /**
     * @var array|ProcessorInterface
     */
    protected array|ProcessorInterface $layoutProcessors;
    /**
     * @var SerializerInterface
     */
    private SerializerInterface $serializer;

    /**
     * @param array $layoutProcessors
     * @param Json|null $serializer
     * @param SerializerInterface|null $serializerInterface
     */
    public function __construct(
        array               $layoutProcessors = [],
        Json                $serializer = null,
        SerializerInterface $serializerInterface = null
    ){
        $this->layoutProcessors = $layoutProcessors;
        $this->serializer = $serializerInterface ?: \Magento\Framework\App\ObjectManager::getInstance()
            ->get(\Magento\Framework\Serialize\Serializer\JsonHexTag::class);
    }

    /**
     * @param $jsLayout
     * @return mixed
     */
    public function getJsLayout($jsLayout): mixed
    {
        $this->jsLayout = isset($jsLayout) && is_array($jsLayout) ? $jsLayout : [];
        foreach ($this->layoutProcessors as $processor) {
            $this->jsLayout = $processor->process($this->jsLayout);
        }

        return $this->serializer->serialize($this->jsLayout);
    }

}
