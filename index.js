const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 5000;



const uri = "mongodb+srv://smartdbuser:JPVyywh4ko8HRyvJ@cluster0.2xgatkm.mongodb.net/?appName=Cluster0";


// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


//middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Smart server in running!')
})


async function run() {
     try{
         await client.connect();

         const database = client.db("smartDeals");
         const productsCollection = database.collection("products");


         app.get('/products', async(req, res) => {
            // const projectFields = {title: 1, price_min: 1,price_max: 1, images: 1};
            // const  cursor = productsCollection.find().sort({ price_min: -1 }).limit(5).project(projectFields);
            
            const cursor = productsCollection.find();
            const result = await cursor.toArray();
            res.send(result);

         });

         app.get('/products/:id', async(req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await productsCollection.findOne(query);
            res.send(result);
         })

         app.post('/products', async(req, res) => {
            const product = req.body;
            const result = await productsCollection.insertOne(product);
            res.send(result);
         })

         app.patch('/products/:id', async(req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const updatedProduct = req.body;
            const update = {
               $set: {
                  name: updatedProduct.name,
                  price: updatedProduct.price,
               }
            }
            const result = await productsCollection.updateOne(query, update);
            res.send(result);
        })

         app.delete('/products/:id', async(req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await productsCollection.deleteOne(query);
            res.send(result);
         });

         // bids related apis
         app.get('/bids', async(req, res) => {
            const cursor = bidsCollection.find();
            const result = await cursor.toArray();
            res.send(result);
         })

         await client.db("admin").command({ ping: 1 });
         console.log("Pinged your deployment. You successfully connected to MongoDB!");
     }
     finally{

     }

}

run().catch(console.dir);


app.listen(port, () => {
  console.log(`Smart server in running on port ${port}`)
})
