package in.rojgarnest.app;

public final class JobLinksCheck {
    public static void main(String[] args) {
        String root = "https://www.rojgarnest.in/";
        String id = "bdfaf8df8a9c";
        String job = "jobs/" + id + ".html";
        if (!id.equals(JobLinks.jobId(root + job + "?ref=share"))) throw new AssertionError("job");
        for (String link : new String[]{null, "", root, root + "privacy.html", root + "jobs/x.html",
                root + "jobs/../" + job, "https://rojgarnest.in/" + job, "https://user@www.rojgarnest.in/" + job,
                "https://www.rojgarnest.in.evil.invalid/" + job, "http://www.rojgarnest.in/" + job}) {
            if (!JobLinks.jobId(link).isEmpty()) throw new AssertionError(link);
        }
        for (String link : new String[]{"intent://app", "file:///tmp", "javascript:alert(1)", "content://example", "bad url"}) {
            if (!JobLinks.web(link).isEmpty()) throw new AssertionError(link);
        }
        if (!root.equals(JobLinks.web(root))) throw new AssertionError("https");
        System.out.println("17 link checks passed");
    }
}
