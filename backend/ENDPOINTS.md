# Endpoints

## **🔓 Rotas Públicas**

- [x] POST /users - Criar usuário
- [x] POST /session - Login (autenticação)

## **🔒 Rotas Autenticadas**

### **👤 Usuários**

- [x] GET /me - Obter dados do usuário logado

### **📁 Categorias**

- [x] POST /categories - Criar categoria **(requer ADMIN)**
- [x] GET /categories - Listar todas as categorias

### **🍕 Produtos**

- [x] POST /products - Criar produto com imagem **(requer ADMIN)**
- [x] DELETE /products/:product_id - Desabilitar produto (soft delete: `disabled = true`) **(requer ADMIN)**
- [x] GET /categories/:category_id/products - Listar produtos por categoria
- [x] GET /products - Listar produtos cadastrados

### **📋 Pedidos**

- [x] POST /orders - Criar pedido
- [x] POST /orders/:order_id/items - Adicionar item ao pedido
- [x] DELETE /orders/:order_id/items/:item_id - Remover item do pedido
- [x] GET /orders - Listar todos os pedidos (com filtro opcional por draft)
- [x] GET /orders/:order_id - Obter detalhes de um pedido específico
- [x] PATCH /orders/:order_id/send - Enviar pedido para produção
- [x] PATCH /orders/:order_id/finish - Finalizar pedido
- [x] DELETE /orders/:order_id - Deletar pedido
