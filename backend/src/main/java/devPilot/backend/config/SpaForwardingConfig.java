package devPilot.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Serves the built SPA for client-side routes.
 *
 * <p>In production the Vite bundle is copied into {@code static/}, so Spring
 * serves {@code /} and the hashed assets directly. Routes such as
 * {@code /dashboard} exist only in React Router: nothing on disk matches them,
 * so a hard refresh or a pasted link would 404. Forward those to
 * {@code index.html} and let the router resolve them in the browser.
 *
 * <p>The patterns exclude the paths the backend must keep handling itself, and
 * match only paths with no dot so a missing asset still 404s instead of
 * silently returning HTML. Note the asymmetry on {@code login}: {@code /login}
 * is a React route and must be forwarded, while {@code /login/oauth2/code/...}
 * is Spring Security's OAuth callback and must not be — so {@code login} is
 * excluded from the multi-segment pattern only.
 */
@Configuration
public class SpaForwardingConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/{path:^(?!api|oauth2|error|assets)[^.]*$}")
                .setViewName("forward:/index.html");
        registry.addViewController("/{path:^(?!api|oauth2|login|error|assets)[^.]*$}/{*rest}")
                .setViewName("forward:/index.html");
    }
}
