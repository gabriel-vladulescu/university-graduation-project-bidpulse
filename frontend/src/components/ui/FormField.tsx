interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export default function FormField({ label, error, hint, required, children }: FormFieldProps) {
  return (
    <div className={`form-field ${error ? "form-field-error" : ""}`}>
      <label>
        {label}
        {required && <span className="field-required">*</span>}
        {children}
      </label>
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
