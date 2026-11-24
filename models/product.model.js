import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    productName:{
        type:String,
        required:true,
        trim:true
    },
    productImage:{
        type:[
            {
                url:{
                    type:string,
                    trim:true,
                    required:true
                },
                publicId:{
                    type:String,
                    trim:true,
                    required:true
                }
            }
        ],
        required:true,
        validate:{
            validator:function(images){
                return Array.isArray(images){
                    return Array.isArray(images) && images.length > 0;
                },
                message:"Minimum of 1 image required"
            }
        }
    },
    productVideo:{
        url:{
            type:String,
            trim:true 
        },
        publicId:{
            type:String,
            trim:true 
        }
    },
    productType:{
        type:String,
        enum:["physical", "digital"],
        trim:true
    },
    productDescription:{
        type:String,
        trim:true,
        required:true 
    },
    unitPrice:{
        type:Number,
        required:true,
        min:0
    },
    quantity:{
        type:Number,
        required:true,
        min:0,
        validate:{
            validator: function(value){
                return Number.isInteger(value);
            },
            message:"Quantity must be a whole number in nature"
        }
    },
    discountedPrice:{
        type:Number,
        min:1,
        default:null,
        validate:{
            function(value){
                if(value === null || value === undefined){
                    return true;
                }
                return value < this.unitPrice;
            },
            message:"Discounted price must be less than the original unit price"
        }
    },
    status:{
        type:String,
        enum:["active", "inactive", "out_of_stock"],
        default:"active",
        lowercase: true 
    },
    categoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Category",
        required:true
    },
    vendorId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Vendor",
        required:true 
    }
}, {timestamps:true});

const Product = mongoose.model("Product", productSchema);
export default Product; 