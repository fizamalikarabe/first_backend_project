const express = require('express');
const multer = require('multer');
const Datastore = require('nedb');
const path = require('path');
const cors = require('cors'); 

const app = express();
const port = process.env.PORT || 3000;

const db = new Datastore({ filename: path.join(__dirname, 'data.db'), autoload: true });

// Configure multer to store uploaded images in the 'public/uploads' directory
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname)); // Add file extension
    }
});

const upload = multer({ storage: storage });

// Serve static files from the "public" directory
app.use(express.static('public'));

app.use(cors());

app.post('/api/cafe', upload.single('image'), (req, res) => {
    console.log('Received POST request to /api/cafe');
    const { location } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null; // Use relative path

    const cafe = { location, imagePath };
    console.log('Cafe data received:', cafe);

    db.insert(cafe, (err, newCafe) => {
        if (err) {
            console.error('Error saving cafe to database:', err);
            res.status(500).json({ error: 'Failed to save cafe to database' });
        } else {
            console.log('Cafe saved to database:', newCafe);
            res.json({ message: 'Cafe data saved successfully', cafe: newCafe });
        }
    });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
