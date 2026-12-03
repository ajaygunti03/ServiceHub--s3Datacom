import * as category from '../services/category.service.js';

//Get all categories
export const getAllCategories = async (req, res, next) => {
    try {
        const categories = await category.getAllCategories(req.query);
            res.status(200).json({
                success: true,
                count: categories.length,
                data: categories
            });
        }
        catch (error) {
            console.error(error);
            next(error);
            // res.status(500).json({
            //     success: false,
            //     message: 'Internal Server Error'
            // });
        }
};

