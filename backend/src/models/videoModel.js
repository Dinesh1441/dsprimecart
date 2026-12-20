import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        unique: true,
    },
    videoUrl: {
        type: String,
        required: true,
    }
   
}, { timestamps : true });

const ProductVideo = mongoose.models.ProductVideo || mongoose.model('ProductVideo', videoSchema);


export default ProductVideo;