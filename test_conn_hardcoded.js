const mongoose = require('mongoose');
const uri = 'mongodb+srv://restromap_user:q8_kx.ypUuvck6X@cluster0.izlgnal.mongodb.net/restromap?appName=Cluster0';
mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log('SUCCESS');
        process.exit(0);
    })
    .catch(err => {
        console.log('FAILURE:', err.message);
        process.exit(1);
    });
