const express = require("express");
const app = express();
const path = require("path");

app.use(express.json());
app.use(express.static("public"));

let events = [];

app.get("/events", (req, res) => {
res.json(events);
});

app.post("/events", (req, res) => {

const event = req.body;

events.push(event);

res.json({message:"Event saved"});

});

app.listen(3000, () => {
console.log("Server running on port 3000");
});
