export type LeadValidationInput = {
  name: string;
  company_name: string;
  email: string;
  phone: string;
  website: string;
  location: string;
  industry: string;
  business_type: string;
};

export type LeadValidationErrors = Partial<
  Record<keyof LeadValidationInput, string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeadInput(
  input: LeadValidationInput,
): LeadValidationErrors {
  const errors: LeadValidationErrors = {};

  if (!input.name.trim()) {
    errors.name = "Name is required.";
  }

  if (input.email.trim() && !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (input.phone.trim()) {
    const digits = input.phone.replace(/\D/g, "");

    if (digits.length < 7 || digits.length > 15) {
      errors.phone = "Enter a valid phone number.";
    }
  }

  if (input.website.trim()) {
    try {
      const value = input.website.trim();
      const url = new URL(
        value.startsWith("http://") || value.startsWith("https://")
          ? value
          : `https://${value}`,
      );

      if (!url.hostname) {
        errors.website = "Enter a valid website.";
      }
    } catch {
      errors.website = "Enter a valid website.";
    }
  }

  if (input.name.trim().length > 200) {
    errors.name = "Name must be 200 characters or fewer.";
  }

  if (input.company_name.trim().length > 200) {
    errors.company_name = "Company name must be 200 characters or fewer.";
  }

  if (input.location.trim().length > 200) {
    errors.location = "Location must be 200 characters or fewer.";
  }

  if (input.industry.trim().length > 120) {
    errors.industry = "Industry must be 120 characters or fewer.";
  }

  if (input.business_type.trim().length > 120) {
    errors.business_type = "Business type must be 120 characters or fewer.";
  }

  return errors;
}
