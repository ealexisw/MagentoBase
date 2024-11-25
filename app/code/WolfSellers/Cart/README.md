# WolfSellers_Cart

Este módulo cambia el comportamiento del carrito en Magento 2, añadiendo nuevas funcionalidades de personalización 
a través de uiComponents y funciones asíncronas. 

## Requisitos

- Magento 2.4.7
- PHP 8.1 o superior
- Composer

## Instalación

1. Clonar o descargar el repositorio.
2. Navegar al directorio raíz de Magento.
3. Ejecutar el siguiente comando de Composer:

    ```bash
    composer require wolfsellers/cart
    ```

4. Habilitar el módulo y limpiar el caché:

    ```bash
    bin/magento module:enable WolfSellers_Cart
    bin/magento setup:upgrade
    bin/magento cache:flush
    ```

## Configuración

(No habilitado)Para configurar el módulo, navegue a **Stores > Configuration > WolfSellers > Cart** y ajuste las opciones según sea necesario.

## Uso

Este módulo agrega nuevas funcionalidades al carrito de compras. Los administradores pueden:
- Personalizar el flujo de trabajo del carrito.
- Añadir reglas personalizadas de precios.

## Soporte

Para preguntas o soporte, contacta a **soporte@wolfsellers.com**.

## Licencia

Este módulo está bajo la licencia MIT.
