import * as available from '../services/availability.service.js';

//Get all availability records
export const getAllAvailability = async (req, res, next) => {
    try {
const availability = await available.getAllAvailability(req.query);
    res.status(200).json({
        success: true,
        count: availability.length,
        data: availability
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

