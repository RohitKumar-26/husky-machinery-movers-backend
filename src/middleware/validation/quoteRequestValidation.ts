import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../utils';

const createQuoteRequestSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Full name is required',
      'string.min': 'Full name must be at least 2 characters long',
      'string.max': 'Full name must be less than 100 characters',
      'any.required': 'Full name is required',
    }),

  email: Joi.string()
    .email()
    .trim()
    .lowercase()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required',
    }),

  phone: Joi.string()
    .trim()
    .pattern(/^[\+]?[1-9][\d]{0,15}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number',
      'string.empty': 'Phone number is required',
      'any.required': 'Phone number is required',
    }),

  pickupAddress: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Pickup address is required',
      'string.min': 'Pickup address must be at least 5 characters long',
      'string.max': 'Pickup address must be less than 500 characters',
      'any.required': 'Pickup address is required',
    }),

  deliveryAddress: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Delivery address is required',
      'string.min': 'Delivery address must be at least 5 characters long',
      'string.max': 'Delivery address must be less than 500 characters',
      'any.required': 'Delivery address is required',
    }),

  companyName: Joi.string()
    .trim()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Company name must be less than 100 characters',
    }),

  equipmentType: Joi.string()
    .valid('CNC Machines', 'Stamping Presses', 'Production Line', 'Heavy Machinery', 'Complete Plant Move', 'Other')
    .required()
    .messages({
      'any.only': 'Equipment type must be one of: CNC Machines, Stamping Presses, Production Line, Heavy Machinery, Complete Plant Move, Other',
      'any.required': 'Equipment type is required',
    }),

  machineryWeight: Joi.number()
    .positive()
    .max(100000)
    .optional()
    .messages({
      'number.positive': 'Machinery weight must be a positive number',
      'number.max': 'Machinery weight must be less than 100,000 kg',
    }),

  machineryDimensions: Joi.object({
    length: Joi.number()
      .positive()
      .max(1000)
      .required()
      .messages({
        'number.positive': 'Length must be a positive number',
        'number.max': 'Length must be less than 1000 meters',
        'any.required': 'Length is required when providing dimensions',
      }),
    width: Joi.number()
      .positive()
      .max(1000)
      .required()
      .messages({
        'number.positive': 'Width must be a positive number',
        'number.max': 'Width must be less than 1000 meters',
        'any.required': 'Width is required when providing dimensions',
      }),
    height: Joi.number()
      .positive()
      .max(1000)
      .required()
      .messages({
        'number.positive': 'Height must be a positive number',
        'number.max': 'Height must be less than 1000 meters',
        'any.required': 'Height is required when providing dimensions',
      }),
  }).optional(),

  preferredDate: Joi.date()
    .min('now')
    .optional()
    .messages({
      'date.min': 'Preferred date cannot be in the past',
    }),

  additionalNotes: Joi.string()
    .trim()
    .max(1000)
    .optional()
    .messages({
      'string.max': 'Additional notes must be less than 1000 characters',
    }),

  urgency: Joi.string()
    .valid('low', 'medium', 'high')
    .required()
    .messages({
      'any.only': 'Urgency must be one of: low, medium, high',
      'any.required': 'Urgency level is required',
    }),
});

export const validateCreateQuoteRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { error, value } = createQuoteRequestSchema.validate(req.body, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  });

  if (error) {
    const validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));

    ApiResponse.validation(res, validationErrors, 'Validation failed');
    return;
  }

  req.body = value;
  next();
};