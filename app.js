const express = require("express");
const app = express();
const dotenv = require("dotenv");
dotenv.config();
const router = require('./Routers/index');


const port = process.env.PORT || 3000;

app.use(router);

app.use(express.json());


app.listen(port);
