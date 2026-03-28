const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    'string.min': 'Title must be at least 3 characters',
    'any.required': 'Title is required',
  }),
  description: Joi.string().max(500).allow('').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'done').default('pending'),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(100).optional(),
  description: Joi.string().max(500).allow('').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'done').optional(),
}).min(1).messages({
  'object.min': 'At least one field is required to update',
});

module.exports = { createTaskSchema, updateTaskSchema };
