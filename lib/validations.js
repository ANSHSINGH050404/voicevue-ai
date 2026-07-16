import { z } from "zod";

// User registration schema
export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  referralCode: z.string().min(3).max(24).optional(),
  batchCode: z.string().min(3).max(12).optional(),
});

// User login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Interview creation schema
export const interviewSchema = z.object({
  jobPosition: z.string().min(1, "Job position is required"),
  jobDescription: z.string().min(1, "Job description is required"),
  duration: z.string().min(1, "Duration is required"),
  type: z
    .union([
      z.string().min(1, "Interview type is required"),
      z.array(z.string()).min(1, "Interview type is required"),
    ])
    .transform((val) => (Array.isArray(val) ? val[0] : val)), // Convert array to string
  questionList: z
    .array(
      z.object({
        question: z.string(),
        type: z.string(),
      }),
    )
    .optional(),
});

// User update schema
export const updateUserSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  picture: z.string().url().optional(),
});

// Post-interview attempt / scorecard request
export const attemptSchema = z.object({
  interview_id: z.string().min(1),
  candidateName: z.string().min(1).max(80).optional(),
  durationSeconds: z.number().int().min(0).max(60 * 60 * 3).optional(),
  transcript: z
    .array(
      z.object({
        role: z.string().optional(),
        content: z.string().optional(),
        text: z.string().optional(),
      }),
    )
    .max(200)
    .optional(),
  isGuest: z.boolean().optional(),
  batchCode: z.string().min(3).max(12).optional(),
});

export const batchCreateSchema = z.object({
  name: z.string().min(2).max(80),
  college: z.string().min(2).max(120).optional(),
});

export const batchJoinSchema = z.object({
  code: z.string().min(3).max(12),
});

/**
 * Validate data against a schema
 */
export function validate(schema, data) {
  try {
    return {
      success: true,
      data: schema.parse(data),
    };
  } catch (error) {
    console.error("Validation error:", error);

    // ZodError uses `.issues` (and sometimes `.errors` as an alias)
    const issues = error?.issues || error?.errors;
    if (Array.isArray(issues)) {
      return {
        success: false,
        errors: issues.map((err) => ({
          field: Array.isArray(err.path) ? err.path.join(".") : "unknown",
          message: err.message,
        })),
      };
    }

    return {
      success: false,
      errors: [
        { field: "unknown", message: error.message || "Validation failed" },
      ],
    };
  }
}
