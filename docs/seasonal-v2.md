# Seasonal refinement V2

Continues the V1 theme architecture and incorporates main's disabled seasonal-content flag. The mode selector never controls event visibility.

- Responsive seasonal image slots for hospitality, recreation, landscape and the properties collection. CSS chooses one initial source; below-fold slots load as they approach the viewport. Explicit switching decodes visible replacement imagery with a bounded wait.
- A 60px mobile navigation bar, icon-led 44px controls, preserved Properties and Book direct links, and unchanged desktop labels.
- Graduated hero shading and semantic destination edge gradients.
- A persistent-root route boundary clears the season on admin/internal navigation and restores visitor choice on return, including in-memory fallback when storage is denied.
- Property galleries, approved copy, logos, fonts, booking/provider logic, SEO and analytics remain intact.

Private image derivatives are ignored by Git and used only by the existing protected-preview build flag. Public Git builds use existing site assets. Photography release and original seasonal branding remain acceptance dependencies. This work does not authorize production deployment.

Validation: production-mode build; automated suite and rendered SEO assertions; Chromium desktop/mobile accessibility and booking-state fixtures; WebKit smoke; narrow navigation comparison; cold-cache mobile resource and simulated slow-network measurements. Live reservations and form writes are not part of verification. Local review evidence records exact environments, limitations and asset provenance.
