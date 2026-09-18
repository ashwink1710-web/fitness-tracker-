const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true,
        maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    age: {
        type: Number,
        min: [10, 'Age must be at least 10'],
        max: [120, 'Age must be less than 120']
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other']
    },
    height: {
        type: Number, // in cm
        min: 0
    },
    weight: {
        type: Number, // in kg
        min: 0
    },
    fitnessGoal: {
        type: String,
        enum: ['weight_loss', 'muscle_gain', 'maintain', 'improve_endurance', 'general_fitness'],
        default: 'general_fitness'
    },
    dailyStepGoal: {
        type: Number,
        default: 10000
    },
    dailyCalorieGoal: {
        type: Number,
        default: 2000
    },
    profilePicture: {
        type: String,
        default: ''
    },
    notificationsEnabled: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

userSchema.virtual('bmi').get(function() {
    if (!this.height || !this.weight) {
        return null;
    }

    const heightInMeters = this.height / 100;
    if (heightInMeters <= 0) {
        return null;
    }

    const bmiValue = this.weight / (heightInMeters * heightInMeters);
    return Math.round(bmiValue * 10) / 10;
});

userSchema.virtual('bmiCategory').get(function() {
    const bmi = this.bmi;

    if (bmi === null) {
        return null;
    }

    if (bmi < 18.5) {
        return 'underweight';
    }

    if (bmi < 25) {
        return 'normal';
    }

    if (bmi < 30) {
        return 'overweight';
    }

    return 'obese';
});

userSchema.virtual('recommendedCaloriesToBurn').get(function() {
    const bmi = this.bmi;

    if (bmi === null) {
        return null;
    }

    let targetCalories;

    if (bmi < 18.5) {
        targetCalories = 200;
    } else if (bmi < 25) {
        targetCalories = 300;
    } else if (bmi < 30) {
        targetCalories = 450;
    } else {
        targetCalories = 600;
    }

    switch (this.fitnessGoal) {
        case 'weight_loss':
            targetCalories += 100;
            break;
        case 'muscle_gain':
            targetCalories -= 50;
            break;
        case 'improve_endurance':
            targetCalories += 50;
            break;
        default:
            targetCalories += 25;
            break;
    }

    return Math.max(150, Math.round(targetCalories / 10) * 10);
});

// Encrypt password using bcrypt
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
