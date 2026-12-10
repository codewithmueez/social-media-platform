// Props: id, label, value, onChange, error, plus any input attribute (type, placeholder...)
function FormField({ id, label, type = "text", value, onChange, error, ...rest }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        className={`form-control${error ? " is-invalid" : ""}`}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      <div className="invalid-feedback">{error}</div>
    </div>
  );
}

export default FormField;