import { z } from "zod";

const valueNameSchema = z.string();
const valueSchema = z.union([z.string(), z.number(), z.boolean()]);
const stateReferenceSchema = z.object({
  ref: valueNameSchema
});
export const initValueSchema = z.union([valueSchema, stateReferenceSchema]);

const effectNameSchema = z.string();
const effectStatementSchema = z.string().refine(value => value.trim().length > 0, { message: "Statement cannot be empty." });

export const conditionNameSchema = z.string();
const conditionStatementSchema = z.string();
const redirectTriggerConditionSchema = z
  .string()
  .trim()
  .min(1, {
    message: "Redirect trigger condition must not be empty.",
  });

export const effectSchema = z.object({
  name: effectNameSchema,
  args: z.union([valueNameSchema, z.array(valueNameSchema)]).optional(),
  conditions: conditionNameSchema.optional(),
  statements: z
    .union([effectStatementSchema, z.array(effectStatementSchema).min(1)]),
});

export const redirectTriggerSchema = z.object({
  condition: redirectTriggerConditionSchema,
  targetId: z.number().optional(),
});

export const stateInitSchema = z.record(valueNameSchema, initValueSchema);
export const effectDefinitionsSchema = z.array(effectSchema);
export const conditionDefinitionsSchema = z
  .record(conditionNameSchema, conditionStatementSchema);
export const redirectTriggersSchema = z.array(redirectTriggerSchema);

export const storyDataSchema = z.object({
  init: stateInitSchema.optional(),
  effects: effectDefinitionsSchema.optional(),
  conditions: conditionDefinitionsSchema.optional(),
  redirectTriggers: redirectTriggersSchema.optional(),
});

const effectInvocationObjectSchema = z.object({
  name: effectNameSchema,
  args: z.array(valueSchema).optional(),
});

const effectInvocationStringSchema = z.string().transform((rawValue, context) => {
  const value = rawValue.trim();

  if (value.length === 0) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Effect invocations must not be empty strings.",
    });
    return z.NEVER;
  }

  return value;
});

export const effectInvocationSchema = z.union([
  effectInvocationObjectSchema,
  effectInvocationStringSchema,
]);

export const effectInvocationsSchema = z.array(effectInvocationSchema);
