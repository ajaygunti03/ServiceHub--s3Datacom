import * as service from '../services/service-request.service.js';

//Get all requests
export const getAllRequests = async (req, res, next) => {
  try {
    const requests = await service.getAllRequests(req.query);
    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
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



// GET request by ID
export const getRequestById = async (req, res, next) => {
  try {
    const request = await service.getRequestById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

export const createRequest = async (req, res, next) => {
  try {
    const { title, description, category, priority, requestedBy, assignedTo } = req.body ?? {};

    // assignedTo is optional — the Dashboard form allows leaving it blank.
    const requiredFields = [title, description, category, priority, requestedBy];
    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];

    if (
      requiredFields.some(value => typeof value !== 'string' || !value.trim()) ||
      !validPriorities.includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a title, description, category, priority, requester, and assignee.'
      });
    }

    const request = await service.createRequest({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      priority,
      requestedBy: requestedBy.trim(),
      assignedTo: typeof assignedTo === 'string' ? assignedTo.trim() : ''
    });

    return res.status(201).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

export const updateRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, priority, status, requestedBy, assignedTo, createdAt } = req.body ?? {};

    const updatedData = {
      title: title?.trim(),
      description: description?.trim(),
      category: category?.trim(),
      priority,
      status,
      requestedBy: requestedBy?.trim(),
      assignedTo: assignedTo?.trim(),
      createdAt
    };

    const request = await service.updateRequest(id, updatedData);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};
export const deleteRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await service.deleteRequest(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service request deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};