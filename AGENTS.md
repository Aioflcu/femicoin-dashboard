# Architecture rules
- Keep wallet operations client-side and avoid introducing fake financial flows into the app.
- Use a single authenticated user session and keep state consistent with the app's actual workflow.
- Keep demo role resolution in a tested pure utility and render the admin view only for the admin role, so demo access stays distinct without adding financial controls.
