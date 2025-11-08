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
         const bidsCollection = database.collection("bids");
         const usersCollection = database.collection("users");
         
            // users related apis
         app.post('/users', async(req, res) => {
               const newUser = req.body;
               const email = req.body.email;
               const query = { email: email };
               const existingUser = await usersCollection.findOne(query);
               if(existingUser){
                res.send({message:'user already exists'});
               }
               else{
                const result = await usersCollection.insertOne(newUser);
               }
                const result = await usersCollection.insertOne(newUser);
                res.send(result);
         })
        
         // products related apis
         app.get('/products', async(req, res) => {
            // const projectFields = {title: 1, price_min: 1,price_max: 1, images: 1};
            // const  cursor = productsCollection.find().sort({ price_min: -1 }).limit(5).project(projectFields);
            
            console.log(req.query);
            const email = req.query.email;
            const query = {};
            if(email){
               query.email = email;
            }

            const cursor = productsCollection.find();
            const result = await cursor.toArray();
            res.send(result);

         });

         app.get('/latest-products', async(req, res) => {
            const cursor = productsCollection.find().sort({createdAt: -1}).limit(6);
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
            const email = req.query.email;
            const query = {};
            if(email){
               query.buyer_email = email;
            }

            const cursor = bidsCollection.find();
            const result = await cursor.toArray();
            res.send(result);
         })

         app.post('/bids', async(req, res) => {
            const newBid = req.body;
            const result = await bidsCollection.insertOne(newBid);
            res.send(result);
         })

         // Send a ping to confirm a successful connection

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
