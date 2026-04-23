const Listing = require("../models/listing");

function buildImageData(file) {
   if (!file) return null;

   return {
      url: file.secure_url || file.url,
      filename: file.public_id,
   };
}

module.exports.index = async(req,res)=>{
   const allListings = await Listing.find({});
   res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewForm = (req, res)=>{
  res.render("listings/new.ejs");
};

module.exports.showListing= async(req,res)=>{
    let{id} = req.params;
    const listing= await Listing.findById(id)
    .populate({
        path:"reviews",
         populate:{path:"author"

         },
        })
    .populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested for does not exit!");
        return res.redirect("/listings");
    }
    console.log(listing);
   res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async (req, res,next) =>{
    const image = buildImageData(req.file);
    if (!image) {
        req.flash("error", "Please upload a listing image.");
        return res.redirect("/listings/new");
    }

     const newListing=new Listing(req.body.listing);
     newListing.owner = req.user._id;
    newListing.image = image;
   
     await newListing.save();
     const successMessage = encodeURIComponent("Listing added successfully.");
     res.redirect(`/listings?success=${successMessage}`);
};


module.exports.renderEditForm = async(req,res)=>{
    let{id} = req.params;
    const listing= await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing you requested for does not exit!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    if (originalImageUrl.includes("/upload")) {
      originalImageUrl = originalImageUrl.replace("/upload","/upload/w_250");
    }
    res.render("listings/edit.ejs",{listing, originalImageUrl});
}

module.exports.updateListing = async(req,res) =>{
    let{id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

    if(typeof req.file !== "undefined"){
      listing.image = buildImageData(req.file);
      await listing.save();
    }
    const successMessage = encodeURIComponent("Listing updated successfully.");
    res.redirect(`/listings/${id}?success=${successMessage}`);
};

module.exports.destroyListing = async (req,res)=>{
    let{id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    const successMessage = encodeURIComponent("Listing deleted successfully.");
    res.redirect(`/listings?success=${successMessage}`);
};
