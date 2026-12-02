import { NextResponse } from "next/server";

type Rule = {
  required?: boolean;
  type?: "string" | "number" | "boolean" | "array";
  min?: number;
  max?: number;
  pattern?: RegExp;
  message?: string; // custom error message for pattern mismatch
};

type Schema = Record<string, Rule>;

function getValueByPath(obj: any, path: string) {
  return path.split(".").reduce((acc, key) => {
    if (acc === undefined || acc === null) return undefined;
    return acc[key];
  }, obj);
}

export function validate(body: any, schema: Schema) {
  const errors: string[] = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = getValueByPath(body, field);

    if (rules.required && (value === undefined || value === null || value === "")) {
      errors.push(`${field} is required`);
      continue;
    }

    if (value !== undefined && value !== null) {
      if (rules.type === "number" && typeof value !== "number") {
        errors.push(`${field} must be a number`);
      }
      if (rules.type === "string" && typeof value !== "string") {
        errors.push(`${field} must be a string`);
      }
      if (rules.type === "array" && !Array.isArray(value)) {
        errors.push(`${field} must be an array`);
      }
      if (rules.min !== undefined && value < rules.min) {
        errors.push(`${field} must be at least ${rules.min}`);
      }
      if (rules.max !== undefined && value > rules.max) {
        errors.push(`${field} must be at most ${rules.max}`);
      }
      if (rules.pattern && typeof value === "string" && !rules.pattern.test(value)) {
        errors.push(rules.message || `${field} is invalid`);
      }
    }
  }

  if (errors.length > 0) {
    return NextResponse.json({ success: false, message: errors.join(", ") }, { status: 400 });
  }

  return null; // no error
}