const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

module.exports.createReview = async(req,res)=>{
        
       let listing=await  Listing.findById(req.params.id);
       let newReview=new Review(req.body.review);
         newReview.author=req.user._id;
         console.log(newReview);
   listing.reviews.push(newReview);

   await newReview.save();
   await listing.save();
   const successMessage = encodeURIComponent("Review added successfully.");
   res.redirect(`/listings/${listing._id}?success=${successMessage}`);
 }



 module.exports.destroyReview = async (req,res)=>{
         let { id ,reviewId } =req.params;
         await Review.findByIdAndDelete(reviewId);
         await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
         const successMessage = encodeURIComponent("Review deleted successfully.");
         res.redirect(`/listings/${id}?success=${successMessage}`);
     }
