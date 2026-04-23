const User = require("../models/user.js");



module.exports.renderSignupForm = (req,res) =>{
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) =>{
    try{
      let {username, email, password} = req.body;
    const newUser = new User({email, username});
    const registeredUser =await User.register(newUser, password);
    console.log(registeredUser);
    req.login(registeredUser, (err) =>{
      if(err){
        return next(err);
      }
      const successMessage = encodeURIComponent("Signup successful. Welcome to Wanderlust!");
      req.session.save(() => {
        res.redirect(`/listings?success=${successMessage}`);
      });
    });
    } catch(e){
        const errorMessage = encodeURIComponent(e.message);
        res.redirect(`/signup?error=${errorMessage}`);
    }
  };

  module.exports.renderLoginForm = (req,res) =>{
    res.render("users/login.ejs", {
      loginError: req.query.error || (res.locals.error && res.locals.error[0]) || null,
    });
  }

  module.exports.login = async (req, res) =>{
         const successMessage = encodeURIComponent("Login successful. Welcome back to Wanderlust!");
         let redirectUrl = res.locals.redirectUrl || "/listings";
         delete req.session.redirectUrl;
         req.session.save(() => {
          const separator = redirectUrl.includes("?") ? "&" : "?";
          res.redirect(`${redirectUrl}${separator}success=${successMessage}`);
         });
};


module.exports.logout = (req,res,next) =>{
    req.logout((err)=>{
        if(err){    return  next(err);
        }
        const successMessage = encodeURIComponent("Logged out successfully.");
        req.session.save(() => {
          res.redirect(`/listings?success=${successMessage}`);
        });
    });};

