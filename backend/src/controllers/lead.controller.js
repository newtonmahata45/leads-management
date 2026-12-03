import {
  createLead,
  getLeads,
  getLeadById,
  updateLead
} from "../services/lead.service.js";

export const createLeadController = async (req, res, next) => {
  try {
    const result = await createLead(req.body);

    if (result.isDuplicate) {
      return res.status(200).json({
        success: true,
        message: "Lead already exists",
        isDuplicate: true,
        data: result.lead,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      isDuplicate: false,
      data: result.lead,
    });
  } catch (error) {
    next(error);
  }
};


export const getLeadsController = async (req, res, next) => {
  try {
    const result = await getLeads(req.query);

    return res.status(200).json({
      success: true,
      message: "Leads retrieved successfully",
      data: result.leads,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};


export const getLeadByIdController = async (req, res, next) => {
  try {
    const lead = await getLeadById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead retrieved successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};


export const updateLeadController = async (req, res, next) => {
  try {
    const updatedLead = await updateLead(
      req.params.id,
      req.body
    );

    if (!updatedLead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: updatedLead,
    });
  } catch (error) {
    next(error);
  }
};