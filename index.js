const express = require('express');// import express module
const app = express();// create an instance of express

// middle ware to parse JSON request bodies
app.use(express.json());

let products = []// in-memory array to store products

app.get('/',(req,res) => {
    res.send('WELCOME TO PRUDUCT API');
})

// endpoint to create a new product
app.post('/products',(req,res) => {
    const { id, name, price, size} = req.body;// extract product details from request body
    if(id == null || name == null || price == null || size == null){ // check if any field is missing
        return res.status(400).json({ error: 'All fields are required' });
    }

    const productId = Number(id);
    if (isNaN(productId)) {
        return res.status(400).json({ error: 'Invalid product ID' });
    }

    const existingProduct = products.find(p => p.id === productId);
    if (existingProduct) {
        return res.status(409).json({ error: 'Product ID already exists' });
    }

    const product = {id: productId, name, price, size};// create a new product object

    products.push(product);

    res.status(201).json({ message: 'Product created successfully' });
    
})

// endpoint to update an existing product
app.put('/products/:id',(req,res) => {
    const id = parseInt(req.params.id) // extract product id from request parameters
    if(isNaN(id)) // check if id is a valid number
        return res.status(400).json({ error: 'Invalid product ID' });

    const productIndex = products.findIndex(p => p.id === id) // find the index of the product to update
    if(productIndex === -1) // check if product exists
        return res.status(404).json({ error: 'Product not found' });

    const {name,price,size} = req.body; // extract updated product details from request body
    const existingProduct = products[productIndex]; // get the existing product details

    const newPrice = price != null ? parseFloat(price) : existingProduct.price; // use existing price if not provided
    const newSize = size != null ? parseInt(size) : existingProduct.size; // use existing size if not provided

    if(isNaN(newPrice) || isNaN(newSize))
        return res.status(400).json({ error: 'price and size must be valid numbers'})

    products[productIndex]= {...existingProduct,
        name: name != null ? String(name) : existingProduct.name, // update name if provided
        price: newPrice, // update Price
        size: newSize // update Size
    }
res.json({ message: 'Product updated successfully', product: products[productIndex] });// return the updated product details as JSON
})

// endpoint to search for products based on name, price, or size
app.get('/products/search',(req,res) => {
    const {name,price,size} = req.query; // extract the search parameters
    if(!name && !price && !size) // check if any search parameter is provided
        return res.status(400).json({ error: 'At least one search parameter is required' });
    let results = products; // start with the full list of products

    if(name){ // filter by name if provided
        results = results.filter(p => p.name.toLowerCase().includes(name.toLowerCase())); // case-insensitive search for name
    }
    if(price){
        results = results.filter(p => p.price === parseFloat(price)) // filter by price if provided
    }
    if(size){
        results = results.filter(p => p.size === parseInt(size)) // filter by size if provided
    }

    if(results.length === 0) // check if any products match the search criteria
        return res.status(404).json({ error: 'No products found matching the search criteria' });
    res.json({count: results.length, results});// return the search results as JSON

})

// endpoint to delete a product by id
app.delete("/products/:id",(req,res) => {
    const id = parseInt(req.params.id) // extract product id from request parameters
    if(isNaN(id)) // check if id is a valid number
        return res.status(400).json({ error: 'Invalid product ID' });

    const productIndex = products.findIndex (p => p.id === id) // find the index of the product to delete
    if(productIndex === -1) // check if product exists
        return res.status(404).json({ error: 'Product not found' });

    products.splice(productIndex,1) // remove the product from the array

    res.json({ message: 'Product has been deleted successfully' });
})

// endpoint to get the list of all products
app.get('/products',(req,res) => {
    res.json(products);// return the list of products as JSON
})

// start the server on port 5000
app.listen(5000,() => {
    console.log('Server is running on port 5000');
})
