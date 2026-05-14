const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const formatUserResponse = (user) => {
    const userData = user.toObject({ virtuals: true });

    return {
        id: userData._id,
        ...userData
    };
};

const removeEmptyFields = (fields) => {
    const cleanedFields = { ...fields };

    Object.keys(cleanedFields).forEach((key) => {
        if (cleanedFields[key] === undefined || cleanedFields[key] === '') {
            delete cleanedFields[key];
        }
    });

    return cleanedFields;
};

const normalizeUserFields = (fields) => {
    const normalizedFields = { ...fields };

    if (typeof normalizedFields.gender === 'string') {
        normalizedFields.gender = normalizedFields.gender.toLowerCase().trim();
    }

    if (typeof normalizedFields.fitnessGoal === 'string') {
        normalizedFields.fitnessGoal = normalizedFields.fitnessGoal.toLowerCase().trim();
    }

    return normalizedFields;
};

// @desc    Register user
// @route   POST /api/users/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { name, email, password, age, gender, height, weight, fitnessGoal } = req.body;
        const userFields = normalizeUserFields(removeEmptyFields({
            name,
            email,
            password,
            age,
            gender,
            height,
            weight,
            fitnessGoal
        }));

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Create user
        const user = await User.create(userFields);

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an email and password'
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            token,
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/users/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const fieldsToUpdate = normalizeUserFields(removeEmptyFields({
            name: req.body.name,
            age: req.body.age,
            gender: req.body.gender,
            height: req.body.height,
            weight: req.body.weight,
            fitnessGoal: req.body.fitnessGoal,
            dailyStepGoal: req.body.dailyStepGoal,
            dailyCalorieGoal: req.body.dailyCalorieGoal,
            notificationsEnabled: req.body.notificationsEnabled
        }));

        const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update password
// @route   PUT /api/users/password
// @access  Private
exports.updatePassword = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+password');

        // Check current password
        if (!(await user.matchPassword(req.body.currentPassword))) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = req.body.newPassword;
        await user.save();

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            token,
            message: 'Password updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete user account
// @route   DELETE /api/users/me
// @access  Private
exports.deleteAccount = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user.id);

        res.status(200).json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
