# JP_Checkout

Este módulo cambia el comportamiento de la lista de direcciones en el onepage checkout en Magento 2, añadiendo la funcionalidad de ver la lista cómo un select
a través de uiComponents.

## Requisitos

- Magento 2.4
- PHP 8.1 o superior
- Composer

## Instalación

1. Clonar o descargar el repositorio.
2. Navegar al directorio raíz de Magento.
3. Ejecutar el siguiente comando de Composer:

    ```bash
    composer require jp/checkout
    ```

4. Habilitar el módulo y limpiar el caché:

    ```bash
    bin/magento module:enable JP_Checkout
    bin/magento setup:upgrade
    bin/magento cache:flush
    ```

## Configuración

(No habilitado)Para configurar el módulo, navegue a **Stores > Configuration > WolfSellers > Cart** y ajuste las opciones según sea necesario.

## Uso

Este módulo agrega nuevas funcionalidades automaticamente al tener 1 o más direcciones guardadas en la libreta de direcciones. 
Para quitas las funcionalidades sólo desintala o inhabilita el modulo.

## Soporte

Para preguntas o soporte, contacta a **patinogutierrez@icloud.com**.

## Licencia

Este módulo está bajo la licencia MIT.
