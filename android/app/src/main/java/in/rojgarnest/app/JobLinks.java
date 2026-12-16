package in.rojgarnest.app;

import java.net.URI;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class JobLinks {
    private static final Pattern JOB = Pattern.compile("/jobs/([a-f0-9]{12})\\.html");
    private JobLinks() {}

    static String web(String value) {
        if (value == null || value.isEmpty()) return "";
        try {
            URI uri = URI.create(value);
            if (uri.getHost() == null || uri.getRawUserInfo() != null) return "";
            if ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme())) return value;
        } catch (IllegalArgumentException invalid) {
            return "";
        }
        return "";
    }

    static String jobId(String value) {
        URI uri = URI.create(web(value));
        if (!"https".equalsIgnoreCase(uri.getScheme()) ||
                !"www.rojgarnest.in".equalsIgnoreCase(uri.getRawAuthority())) return "";
        Matcher match = JOB.matcher(uri.getRawPath());
        return match.matches() ? match.group(1) : "";
    }
}
