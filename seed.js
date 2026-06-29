const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Product = require('./models/Product');
const Inventory = require('./models/Inventory');
const User = require('./models/User');

dotenv.config();

// ============================================================
// PRODUCT DATA — 50 Products
// ============================================================
const products = [
    { name: "Classic Saffron Badam Milk", description: "Premium chilled badam milk infused with authentic Kashmiri saffron.", price: 120, image: "https://images.unsplash.com/photo-1542838132-92c53300491e", flavor: "Saffron", category: "Classic", stock: 60, bottleReturnDeposit: 10, ingredients: ["Premium Milk", "Almonds", "Saffron", "Cardamom"], volume: "250ml", calories: 180, rating: 4.8, reviews: 245, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Cardamom Bliss", description: "Smooth badam milk blended with aromatic green cardamom.", price: 115, image: "https://images.unsplash.com/photo-1514996937319-344454492b37", flavor: "Cardamom", category: "Classic", stock: 55, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Cardamom"], volume: "250ml", calories: 170, rating: 4.7, reviews: 180, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Rose Almond Delight", description: "Refreshing almond milk with natural rose essence.", price: 125, image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05", flavor: "Rose", category: "Specialty", stock: 45, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Rose"], volume: "250ml", calories: 185, rating: 4.9, reviews: 310, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Chocolate Badam Fusion", description: "Creamy chocolate badam milk crafted with Belgian cocoa.", price: 145, image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c", flavor: "Chocolate", category: "Specialty", stock: 70, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Belgian Cocoa"], volume: "250ml", calories: 210, rating: 4.8, reviews: 520, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Roasted Pista Delight", description: "Rich pista flavored chilled almond milk.", price: 135, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff", flavor: "Pistachio", category: "Specialty", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Pistachios"], volume: "250ml", calories: 195, rating: 4.8, reviews: 240, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Honey Almond Bliss", description: "Natural honey blended with creamy almond milk.", price: 150, image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187", flavor: "Honey", category: "Specialty", stock: 45, bottleReturnDeposit: 10, ingredients: ["Milk", "Honey", "Almonds"], volume: "250ml", calories: 190, rating: 4.9, reviews: 270, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Vanilla Almond Dream", description: "Smooth vanilla flavored premium almond milk.", price: 140, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd", flavor: "Vanilla", category: "Specialty", stock: 60, bottleReturnDeposit: 10, ingredients: ["Milk", "Vanilla", "Almonds"], volume: "250ml", calories: 180, rating: 4.7, reviews: 165, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Coffee Almond Latte", description: "Perfect blend of espresso and almond milk.", price: 155, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085", flavor: "Coffee", category: "Specialty", stock: 50, bottleReturnDeposit: 10, ingredients: ["Milk", "Coffee", "Almonds"], volume: "250ml", calories: 200, rating: 4.8, reviews: 330, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Kesar Premium", description: "Extra saffron enriched royal badam milk.", price: 160, image: "https://images.unsplash.com/photo-1529042410759-befb1204b468", flavor: "Kesar", category: "Classic", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Premium Saffron"], volume: "250ml", calories: 190, rating: 5.0, reviews: 430, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Dry Fruit Supreme", description: "Loaded with premium dry fruits and almonds.", price: 170, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Dry Fruits", category: "Classic", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Cashews", "Pistachios", "Raisins"], volume: "250ml", calories: 240, rating: 4.9, reviews: 395, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Sugar Free Classic", description: "Healthy classic badam milk sweetened naturally.", price: 135, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307", flavor: "Classic", category: "Sugar Free", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Stevia"], volume: "250ml", calories: 110, rating: 4.8, reviews: 175, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Sugar Free Chocolate", description: "Belgian cocoa without added sugar.", price: 155, image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e", flavor: "Chocolate", category: "Sugar Free", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Cocoa", "Stevia"], volume: "250ml", calories: 125, rating: 4.7, reviews: 120, bestseller: false, featured: false, isSugarFree: true, isActive: true },
    { name: "Sugar Free Vanilla", description: "Vanilla flavored healthy almond milk.", price: 150, image: "https://images.unsplash.com/photo-1488477181946-6428a0291777", flavor: "Vanilla", category: "Sugar Free", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Vanilla", "Stevia"], volume: "250ml", calories: 118, rating: 4.8, reviews: 150, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Mango Badam Milk", description: "Seasonal Alphonso mango almond milk.", price: 160, image: "https://images.unsplash.com/photo-1553279768-865429fa0078", flavor: "Mango", category: "Seasonal", stock: 50, bottleReturnDeposit: 10, ingredients: ["Milk", "Mango", "Almonds"], volume: "250ml", calories: 205, rating: 4.9, reviews: 410, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Strawberry Almond Shake", description: "Fresh strawberries blended with almond milk.", price: 150, image: "https://images.unsplash.com/photo-1497534446932-c925b458314e", flavor: "Strawberry", category: "Seasonal", stock: 45, bottleReturnDeposit: 10, ingredients: ["Milk", "Strawberry", "Almonds"], volume: "250ml", calories: 190, rating: 4.8, reviews: 270, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Lychee Almond Cooler", description: "Refreshing lychee flavored badam milk.", price: 155, image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05", flavor: "Lychee", category: "Seasonal", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Lychee", "Almonds"], volume: "250ml", calories: 180, rating: 4.6, reviews: 95, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Family Pack Classic", description: "1 Litre classic badam milk for family.", price: 450, image: "https://images.unsplash.com/photo-1528740096961-3798add19cb1", flavor: "Classic", category: "Family Pack", stock: 25, bottleReturnDeposit: 40, ingredients: ["Milk", "Almonds", "Cardamom", "Saffron"], volume: "1000ml", calories: 720, rating: 4.9, reviews: 250, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Family Pack Chocolate", description: "1 Litre chocolate almond milk.", price: 480, image: "https://images.unsplash.com/photo-1547592180-85f173990554", flavor: "Chocolate", category: "Family Pack", stock: 20, bottleReturnDeposit: 40, ingredients: ["Milk", "Almonds", "Belgian Cocoa"], volume: "1000ml", calories: 810, rating: 4.8, reviews: 180, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Family Pack Honey", description: "Honey infused family pack almond milk.", price: 490, image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187", flavor: "Honey", category: "Family Pack", stock: 20, bottleReturnDeposit: 40, ingredients: ["Milk", "Honey", "Almonds"], volume: "1000ml", calories: 780, rating: 4.8, reviews: 165, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Family Pack Dry Fruit", description: "Premium dry fruit family combo.", price: 520, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Dry Fruits", category: "Family Pack", stock: 15, bottleReturnDeposit: 40, ingredients: ["Milk", "Almonds", "Dry Fruits"], volume: "1000ml", calories: 850, rating: 5.0, reviews: 300, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Family Pack Sugar Free", description: "Healthy family-size sugar-free badam milk.", price: 500, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd", flavor: "Classic", category: "Family Pack", stock: 18, bottleReturnDeposit: 40, ingredients: ["Milk", "Almonds", "Stevia"], volume: "1000ml", calories: 600, rating: 4.9, reviews: 190, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Coconut Almond Bliss", description: "Creamy coconut and almond fusion.", price: 150, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085", flavor: "Coconut", category: "Specialty", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Coconut"], volume: "250ml", calories: 185, rating: 4.7, reviews: 110, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Cashew Almond Fusion", description: "Rich cashew and almond milk blend.", price: 165, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Cashew", category: "Specialty", stock: 38, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Cashews"], volume: "250ml", calories: 220, rating: 4.8, reviews: 215, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Hazelnut Almond Delight", description: "Smooth hazelnut infused almond milk.", price: 170, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff", flavor: "Hazelnut", category: "Specialty", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Hazelnuts", "Almonds"], volume: "250ml", calories: 215, rating: 4.8, reviews: 180, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Blueberry Almond Shake", description: "Fresh blueberry flavored badam milk.", price: 160, image: "https://images.unsplash.com/photo-1497534446932-c925b458314e", flavor: "Blueberry", category: "Seasonal", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Blueberries", "Almonds"], volume: "250ml", calories: 190, rating: 4.7, reviews: 95, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Orange Almond Cooler", description: "Tangy orange with creamy almond milk.", price: 150, image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05", flavor: "Orange", category: "Seasonal", stock: 28, bottleReturnDeposit: 10, ingredients: ["Milk", "Orange", "Almonds"], volume: "250ml", calories: 180, rating: 4.6, reviews: 80, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Pineapple Almond Milk", description: "Refreshing tropical pineapple flavor.", price: 155, image: "https://images.unsplash.com/photo-1553279768-865429fa0078", flavor: "Pineapple", category: "Seasonal", stock: 26, bottleReturnDeposit: 10, ingredients: ["Milk", "Pineapple", "Almonds"], volume: "250ml", calories: 182, rating: 4.6, reviews: 70, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Badam Kulfi Shake", description: "Traditional kulfi-inspired almond milk.", price: 165, image: "https://images.unsplash.com/photo-1529042410759-befb1204b468", flavor: "Kulfi", category: "Seasonal", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Saffron", "Pistachios"], volume: "250ml", calories: 220, rating: 4.9, reviews: 310, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Premium Royal Badam", description: "Luxury royal badam milk with saffron and dry fruits.", price: 190, image: "https://images.unsplash.com/photo-1542838132-92c53300491e", flavor: "Royal", category: "Classic", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Saffron", "Dry Fruits"], volume: "250ml", calories: 240, rating: 5.0, reviews: 420, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Royal Pistachio Gold", description: "Premium pista almond milk topped with saffron.", price: 185, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff", flavor: "Pistachio", category: "Classic", stock: 32, bottleReturnDeposit: 10, ingredients: ["Milk", "Pistachios", "Almonds", "Saffron"], volume: "250ml", calories: 225, rating: 4.9, reviews: 260, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Sugar Free Rose", description: "Rose flavored almond milk with natural stevia.", price: 145, image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05", flavor: "Rose", category: "Sugar Free", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Rose", "Stevia"], volume: "250ml", calories: 120, rating: 4.8, reviews: 140, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Sugar Free Mango", description: "Fresh mango badam milk without added sugar.", price: 155, image: "https://images.unsplash.com/photo-1553279768-865429fa0078", flavor: "Mango", category: "Sugar Free", stock: 32, bottleReturnDeposit: 10, ingredients: ["Milk", "Mango", "Stevia"], volume: "250ml", calories: 125, rating: 4.7, reviews: 100, bestseller: false, featured: false, isSugarFree: true, isActive: true },
    { name: "Sugar Free Coffee", description: "Coffee flavored healthy badam milk.", price: 160, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085", flavor: "Coffee", category: "Sugar Free", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Coffee", "Stevia"], volume: "250ml", calories: 118, rating: 4.8, reviews: 150, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Sugar Free Pistachio", description: "Healthy pista flavored almond milk.", price: 165, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff", flavor: "Pistachio", category: "Sugar Free", stock: 25, bottleReturnDeposit: 10, ingredients: ["Milk", "Pistachios", "Stevia"], volume: "250ml", calories: 125, rating: 4.9, reviews: 175, bestseller: true, featured: true, isSugarFree: true, isActive: true },
    { name: "Sugar Free Honey", description: "Naturally sweet almond milk with no refined sugar.", price: 170, image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187", flavor: "Honey", category: "Sugar Free", stock: 28, bottleReturnDeposit: 10, ingredients: ["Milk", "Organic Honey", "Stevia"], volume: "250ml", calories: 128, rating: 4.8, reviews: 145, bestseller: false, featured: true, isSugarFree: true, isActive: true },
    { name: "Premium Dry Fruit Gold", description: "Loaded with premium almonds, cashews, pistachios and saffron.", price: 195, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Dry Fruit", category: "Classic", stock: 22, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Cashews", "Pistachios", "Saffron"], volume: "250ml", calories: 250, rating: 5.0, reviews: 500, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Almond Energy Boost", description: "Protein-rich almond milk for active lifestyles.", price: 175, image: "https://images.unsplash.com/photo-1542838132-92c53300491e", flavor: "Protein", category: "Specialty", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Protein Blend"], volume: "250ml", calories: 230, rating: 4.8, reviews: 205, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Nutty Supreme", description: "Blend of almonds, walnuts and cashews.", price: 180, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Mixed Nuts", category: "Specialty", stock: 34, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Walnuts", "Cashews"], volume: "250ml", calories: 245, rating: 4.9, reviews: 240, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Royal Almond Deluxe", description: "A luxurious premium almond milk with rich saffron and cardamom.", price: 200, image: "https://images.unsplash.com/photo-1529042410759-befb1204b468", flavor: "Royal Deluxe", category: "Classic", stock: 20, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Saffron", "Cardamom"], volume: "250ml", calories: 245, rating: 5.0, reviews: 620, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Festival Special Badam Milk", description: "Limited edition festive almond milk with premium dry fruits.", price: 210, image: "https://images.unsplash.com/photo-1542838132-92c53300491e", flavor: "Festival", category: "Seasonal", stock: 25, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Dry Fruits", "Saffron"], volume: "250ml", calories: 255, rating: 5.0, reviews: 340, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Royal Kesar Supreme", description: "Premium badam milk enriched with handpicked Kashmiri saffron and almonds.", price: 220, image: "https://images.unsplash.com/photo-1529042410759-befb1204b468", flavor: "Kesar", category: "Classic", stock: 25, bottleReturnDeposit: 10, ingredients: ["Milk", "Almonds", "Kesar", "Cardamom"], volume: "250ml", calories: 245, rating: 5.0, reviews: 620, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Banana Almond Energy", description: "Protein-rich banana almond milk for a healthy lifestyle.", price: 165, image: "https://images.unsplash.com/photo-1603833665858-e61d17a86224", flavor: "Banana", category: "Specialty", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Banana", "Almonds"], volume: "250ml", calories: 210, rating: 4.8, reviews: 185, bestseller: false, featured: true, isSugarFree: false, isActive: true },
    { name: "Dates Badam Milk", description: "Naturally sweet almond milk blended with premium dates.", price: 170, image: "https://images.unsplash.com/photo-1515543904379-3d757afe72e2", flavor: "Dates", category: "Specialty", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Dates", "Almonds"], volume: "250ml", calories: 225, rating: 4.9, reviews: 215, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Fig Almond Delight", description: "Creamy badam milk infused with dried figs.", price: 175, image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc", flavor: "Fig", category: "Specialty", stock: 32, bottleReturnDeposit: 10, ingredients: ["Milk", "Figs", "Almonds"], volume: "250ml", calories: 220, rating: 4.8, reviews: 165, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Premium Walnut Almond", description: "Healthy walnut and almond milk packed with nutrients.", price: 180, image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061", flavor: "Walnut", category: "Specialty", stock: 30, bottleReturnDeposit: 10, ingredients: ["Milk", "Walnuts", "Almonds"], volume: "250ml", calories: 235, rating: 4.9, reviews: 250, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Mint Almond Cooler", description: "Refreshing mint flavored chilled almond milk.", price: 155, image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05", flavor: "Mint", category: "Seasonal", stock: 35, bottleReturnDeposit: 10, ingredients: ["Milk", "Mint", "Almonds"], volume: "250ml", calories: 175, rating: 4.7, reviews: 120, bestseller: false, featured: false, isSugarFree: false, isActive: true },
    { name: "Premium Chocolate Deluxe", description: "Rich Belgian chocolate badam milk with roasted almonds.", price: 195, image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c", flavor: "Chocolate", category: "Specialty", stock: 40, bottleReturnDeposit: 10, ingredients: ["Milk", "Belgian Chocolate", "Almonds"], volume: "250ml", calories: 250, rating: 5.0, reviews: 540, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Royal Family Celebration Pack", description: "Premium 2 litre celebration pack for parties and family gatherings.", price: 650, image: "https://images.unsplash.com/photo-1528740096961-3798add19cb1", flavor: "Mixed", category: "Family Pack", stock: 15, bottleReturnDeposit: 60, ingredients: ["Milk", "Almonds", "Dry Fruits", "Saffron"], volume: "2000ml", calories: 1450, rating: 5.0, reviews: 340, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Summer Mango Fiesta", description: "Limited edition Alphonso mango badam milk for summer.", price: 180, image: "https://images.unsplash.com/photo-1553279768-865429fa0078", flavor: "Mango", category: "Seasonal", stock: 28, bottleReturnDeposit: 10, ingredients: ["Milk", "Alphonso Mango", "Almonds"], volume: "250ml", calories: 215, rating: 4.9, reviews: 275, bestseller: true, featured: true, isSugarFree: false, isActive: true },
    { name: "Signature Badam Bliss Reserve", description: "Our flagship handcrafted premium almond milk featuring the finest almonds, saffron and cardamom.", price: 250, image: "https://images.unsplash.com/photo-1542838132-92c53300491e", flavor: "Reserve", category: "Classic", stock: 20, bottleReturnDeposit: 15, ingredients: ["Premium Milk", "Premium Almonds", "Kashmiri Saffron", "Cardamom"], volume: "250ml", calories: 260, rating: 5.0, reviews: 1000, bestseller: true, featured: true, isSugarFree: false, isActive: true }
];

console.log("Total products in array:", products.length);

// ============================================================
// HELPER — Generates EXACTLY 10 Raw Materials per product
// ============================================================
function getFlavorMaterial(flavor, stock) {
    const flavorMap = {
        "Saffron": { materialName: "Extra Saffron Infusion", quantity: stock * 0.15, unit: "grams" },
        "Kesar": { materialName: "Kashmiri Kesar Paste", quantity: stock * 0.20, unit: "grams" },
        "Cardamom": { materialName: "Cardamom Extract", quantity: stock * 0.8, unit: "ml" },
        "Chocolate": { materialName: "Belgian Cocoa Powder", quantity: stock * 5, unit: "grams" },
        "Coffee": { materialName: "Arabica Coffee Powder", quantity: stock * 4, unit: "grams" },
        "Rose": { materialName: "Organic Rose Syrup", quantity: stock * 6, unit: "ml" },
        "Pistachio": { materialName: "Roasted Pistachios", quantity: stock * 10, unit: "grams" },
        "Honey": { materialName: "Natural Honey", quantity: stock * 8, unit: "ml" },
        "Vanilla": { materialName: "Vanilla Extract", quantity: stock * 3, unit: "ml" },
        "Mango": { materialName: "Alphonso Mango Pulp", quantity: stock * 15, unit: "grams" },
        "Strawberry": { materialName: "Fresh Strawberry Pulp", quantity: stock * 15, unit: "grams" },
        "Banana": { materialName: "Banana Puree", quantity: stock * 15, unit: "grams" },
        "Dates": { materialName: "Premium Dates Paste", quantity: stock * 12, unit: "grams" },
        "Fig": { materialName: "Dried Fig Paste", quantity: stock * 12, unit: "grams" },
        "Walnut": { materialName: "Premium Walnuts", quantity: stock * 10, unit: "grams" },
        "Mixed Nuts": { materialName: "Mixed Nuts Blend", quantity: stock * 16, unit: "grams" },
        "Hazelnut": { materialName: "Hazelnut Paste", quantity: stock * 8, unit: "grams" },
        "Coconut": { materialName: "Coconut Cream", quantity: stock * 10, unit: "ml" },
        "Cashew": { materialName: "Cashew Paste", quantity: stock * 10, unit: "grams" },
        "Kulfi": { materialName: "Kulfi Base Mix", quantity: stock * 12, unit: "grams" },
        "Royal": { materialName: "Royal Saffron & Nuts Mix", quantity: stock * 15, unit: "grams" },
        "Classic": { materialName: "Classic Badam Mix", quantity: stock * 5, unit: "grams" },
        "Blueberry": { materialName: "Blueberry Puree", quantity: stock * 12, unit: "grams" },
        "Orange": { materialName: "Orange Zest Extract", quantity: stock * 5, unit: "ml" },
        "Pineapple": { materialName: "Pineapple Pulp", quantity: stock * 15, unit: "grams" },
        "Lychee": { materialName: "Lychee Syrup", quantity: stock * 8, unit: "ml" },
        "Dry Fruit": { materialName: "Mixed Dry Fruit Mix", quantity: stock * 18, unit: "grams" },
        "Dry Fruits": { materialName: "Mixed Dry Fruit Mix", quantity: stock * 18, unit: "grams" },
        "Mint": { materialName: "Fresh Mint Extract", quantity: stock * 4, unit: "ml" },
        "Protein": { materialName: "Whey Protein Blend", quantity: stock * 10, unit: "grams" },
        "Mixed": { materialName: "Mixed Premium Flavor", quantity: stock * 10, unit: "grams" },
        "Reserve": { materialName: "Reserve Premium Extract", quantity: stock * 12, unit: "grams" },
        "Festival": { materialName: "Festival Special Spice Mix", quantity: stock * 8, unit: "grams" },
        "Royal Deluxe": { materialName: "Royal Deluxe Saffron Mix", quantity: stock * 12, unit: "grams" }
    };

    return flavorMap[flavor] || { materialName: "Natural Flavor Essence", quantity: stock * 3, unit: "grams" };
}

function generateRawMaterials(product) {
    const isFamily = product.category === "Family Pack";
    const stock = product.stock;

    return [
        // 1. Bottle
        {
            materialName: isFamily ? "Large Glass Bottle (1L/2L)" : "Premium Glass Bottle (250ml)",
            quantity: stock,
            unit: "pcs"
        },
        // 2. Sealing Cap
        {
            materialName: "Tamper-Proof Sealing Cap",
            quantity: stock,
            unit: "pcs"
        },
        // 3. Branded Label
        {
            materialName: "Branded Product Label",
            quantity: stock,
            unit: "pcs"
        },
        // 4. Milk (scaled for family pack)
        {
            materialName: "Fresh Cow Milk",
            quantity: stock * (isFamily ? 1.2 : 0.30),
            unit: "litres"
        },
        // 5. Almonds
        {
            materialName: "Premium Almonds",
            quantity: stock * 20,
            unit: "grams"
        },
        // 6. Cardamom (universal spice)
        {
            materialName: "Green Cardamom Powder",
            quantity: stock * 0.5,
            unit: "grams"
        },
        // 7. Saffron (universal premium touch)
        {
            materialName: "Kashmiri Saffron Threads",
            quantity: stock * 0.1,
            unit: "grams"
        },
        // 8. Sweetener (conditional)
        product.isSugarFree
            ? { materialName: "Stevia Extract", quantity: stock * 2, unit: "grams" }
            : { materialName: "Organic Cane Sugar", quantity: stock * 12, unit: "grams" },
        // 9. Flavor Extract (mapped via helper)
        getFlavorMaterial(product.flavor, stock),
        // 10. Natural Preservative
        {
            materialName: "Natural Food Preservative",
            quantity: stock * 2,
            unit: "ml"
        }
    ];
}

// ============================================================
// MAIN SEED FUNCTION
// ============================================================
async function seedDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/badam_bliss');
        console.log('✅ Seed: Connected to Database...');

        // Clear existing data
        await Product.deleteMany({});
        console.log('✅ Seed: Cleared products...');
        await Inventory.deleteMany({});
        console.log('✅ Seed: Cleared inventory...');
        await User.deleteMany({});
        console.log('✅ Seed: Cleared users...');

        // -------- Seed Users --------
        const salt = await bcrypt.genSalt(10);
        const hashedAdminPassword = await bcrypt.hash('admin123', salt);
        const hashedCustomerPassword = await bcrypt.hash('customer123', salt);

        await User.create([
            {
                name: 'Badam Admin',
                email: 'admin@badambliss.com',
                password: hashedAdminPassword,
                role: 'admin',
                rewardPoints: 100,
                addresses: [{
                    street: '123 Almond Lane, IT Park',
                    city: 'Bangalore',
                    state: 'Karnataka',
                    zipCode: '560001',
                    isDefault: true
                }]
            },
            {
                name: 'Sivakiran',
                email: 'siva@badambliss.com',
                password: hashedCustomerPassword,
                role: 'customer',
                rewardPoints: 250,
                addresses: [{
                    street: '456 Saffron Street, HSR Layout',
                    city: 'Hyderabad',
                    state: 'Telangana',
                    zipCode: '500001',
                    isDefault: true
                }]
            }
        ]);
        console.log('✅ Seed: Users created (admin@badambliss.com / siva@badambliss.com)...');

        // -------- Seed Products & Inventory --------
        let totalRawMaterials = 0;
        for (const prod of products) {
            const createdProduct = await Product.create(prod);

            // Build the raw materials array FIRST (exactly 10 items)
            const rawMaterials = generateRawMaterials(createdProduct);
            totalRawMaterials += rawMaterials.length;

            // Then create the inventory ONCE
            await Inventory.create({
                productId: createdProduct._id,
                currentStock: createdProduct.stock,
                reorderLevel: 15,
                rawMaterials
            });
        }

        const totalProducts = await Product.countDocuments();
        console.log(`✅ Seed: Inserted ${totalProducts} products`);
        console.log(`✅ Seed: Total raw materials entries: ${totalRawMaterials} (avg ${totalRawMaterials / totalProducts} per product)`);
        console.log('🎉 Seed: Products and Inventory successfully seeded!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
}

seedDB();
