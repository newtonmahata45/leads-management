import supabase from "../config/supabase.js";
import { canTransitionStatus } from "../utils/lead.utils.js";


export const createLead = async (leadData) => {
  const {
    name,
    phone,
    email,
    source,
    budget,
    looking_for,
  } = leadData;

  // Check for an existing lead
  const { data: existingLead, error: searchError } = await supabase
    .from("leads")
    .select("*")
    .eq("normalized_phone", phone)
    .maybeSingle();

  if (searchError) {
    throw searchError;
  }

  // Return existing lead if duplicate
  if (existingLead) {
    return {
      lead: existingLead,
      isDuplicate: true,
    };
  }

  // Insert new lead
  const { data: newLead, error: insertError } = await supabase
    .from("leads")
    .insert({
      name,
      phone,
      normalized_phone: phone,
      email: email || null,
      source,
      budget: budget ?? null,
      looking_for: looking_for || null,
    })
    .select()
    .single();

  if (insertError) {
    // Handle concurrent duplicate requests
    if (insertError.code === "23505") {
      const { data: duplicateLead, error: duplicateError } =
        await supabase
          .from("leads")
          .select("*")
          .eq("normalized_phone", phone)
          .single();

      if (duplicateError) {
        throw duplicateError;
      }

      return {
        lead: duplicateLead,
        isDuplicate: true,
      };
    }

    throw insertError;
  }

  return {
    lead: newLead,
    isDuplicate: false,
  };
};


export const getLeads = async (filters) => {
  const {
    status,
    source,
    page,
    limit,
    sort,
    order,
  } = filters;

  const offset = (page - 1) * limit;

  let query = supabase
    .from("leads")
    .select("*", { count: "exact" });

  // Status filter
  if (status) {
    query = query.eq("status", status);
  }

  // Source filter
  if (source) {
    query = query.eq("source", source);
  }

  // Sorting
  query = query.order(sort, {
    ascending: order === "asc",
  });

  // Pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    throw error;
  }

  return {
    leads: data,
    pagination: {
      totalRecords: count,
      currentPage: page,
      limit,
      totalPages: Math.ceil(count / limit),
      hasNextPage: page * limit < count,
      hasPreviousPage: page > 1,
    },
  };
};


export const getLeadById = async (id) => {
  const { data, error } = await supabase
    .from("leads")
    .select(`
      *,
      lead_notes (
        id,
        note,
        created_at
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};


export const updateLead = async (id, updateData) => {
  const { status, note } = updateData;

  // 1. Check whether the lead exists
  const { data: existingLead, error: fetchError } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  if (!existingLead) {
    return null;
  }

  // 2. Validate status transition
  if (status && status !== existingLead.status) {
    const isAllowed = canTransitionStatus(existingLead.status, status);

    if (!isAllowed) {
      const error = new Error(
        `Cannot change status from ${existingLead.status} to ${status}`
      );

      error.statusCode = 422;
      throw error;
    }
  }

  // 3. Update status if provided
  let updatedLead = existingLead;

  if (status && status !== existingLead.status) {
    const { data, error } = await supabase
      .from("leads")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    updatedLead = data;
  }

  // 4. Insert note if provided
  if (note) {
    const { error } = await supabase
      .from("lead_notes")
      .insert({
        lead_id: id,
        note,
      });

    if (error) {
      throw error;
    }
  }

  // 5. Return updated lead with notes
  const { data, error } = await supabase
    .from("leads")
    .select(`
      *,
      lead_notes (
        id,
        note,
        created_at
      )
    `)
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};