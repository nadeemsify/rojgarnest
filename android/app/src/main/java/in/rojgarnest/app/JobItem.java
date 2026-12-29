package in.rojgarnest.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;
import java.util.regex.Pattern;

final class JobItem {
    final String title, source, level, kind, department, state, district, date, lastDate, salary, url, apply, category, searchText;
    final String vacancies, qualification, description, venue, experience, age, selection, fees;
    final boolean isPdf;

    private static final Pattern DATE_PREFIX = Pattern.compile("^\\d{1,2}(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern SERIAL_PREFIX = Pattern.compile("^\\d{1,2}\\s+\\d+\\s+");
    private static final Pattern DATE_SUFFIX_NEW = Pattern.compile("(?:Reg)?NEW\\s*\\d{1,2}\\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*\\d{2,4}\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern DATE_SUFFIX = Pattern.compile("\\)?\\d{1,2}\\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*\\d{2,4}\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern TIMESTAMP_SUFFIX = Pattern.compile("\\s*-?\\s*\\d{1,2}-\\d{1,2}-\\d{4}\\s+\\d{1,2}:\\d{2}:\\d{2}\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern PDF_SUFFIX = Pattern.compile("\\.?PDF$", Pattern.CASE_INSENSITIVE);
    private static final Pattern PAREN_NUM = Pattern.compile("\\s*\\(\\d+\\)\\s*$");
    private static final Pattern UNDERSCORE_NUM = Pattern.compile("\\s*_\\d+\\s*$");
    private static final Pattern REG_TAIL = Pattern.compile("[\\s:\\-–.]*\\bReg\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern OPEN_PAREN = Pattern.compile("\\(\\s*$");
    private static final Pattern TRIM_EDGES = Pattern.compile("^[\\s:\\-–.]+|[\\s:\\-–.]+$");

    private static final Pattern BAD_QUAL = Pattern.compile(
        "^[,;:\\s&●•]|shall\\s+not|will\\s+not|does\\s+not|mere\\s+possession|not\\s+entitle|" +
        "failing\\s+which|summarily\\s+rejected|canvass|the\\s+(?:bank|corporation)\\s+reserves?|" +
        "on\\s+the\\s+date\\s+of\\s+(?:document|certificate)|proof\\s+of\\s+age|" +
        "for\\s+each\\.\\s*a\\s+separate|a\\s+separate\\s+application|" +
        "in\\s+case\\s+of\\s+(?:your|their)\\s+selection|should\\s+be\\s+enclosed|" +
        "Monthly\\s+Stipend|Consolidated\\s+Pay\\s+per|General\\s+Co\\s*nditions?|" +
        "as\\s+per\\s+the\\s+advertisement|and\\s+necessary\\s+documents|their\\s+candidature|" +
        "Degree\\s+certificate,\\s+Date\\s+of\\s+birth", Pattern.CASE_INSENSITIVE);

    private JobItem(JSONObject json) {
        String rawTitle = json.optString("title").trim();
        title = cleanTitle(rawTitle);
        source = json.optString("source").trim();
        level = json.optString("level").toLowerCase(Locale.ROOT);
        kind = json.optString("kind").toLowerCase(Locale.ROOT);
        department = json.optString("dept").trim();
        state = json.optString("state").trim();
        district = json.optString("district").trim();
        date = json.optString("date").trim();
        lastDate = json.optString("lastDate").trim();
        JSONObject pdf = json.optJSONObject("pdfInfo");
        String rawSalary = json.optString("salary", "").trim();
        salary = rawSalary.isEmpty() && pdf != null ? pdf.optString("pay", "").trim() : rawSalary;
        url = json.optString("url").trim();
        apply = json.optString("apply").trim();
        category = json.optString("cat").trim();
        isPdf = json.optBoolean("isPdf") || url.toLowerCase(Locale.ROOT).contains(".pdf");
        String rawQual = first(value(json, "qual"), pdf == null ? "" : value(pdf, "qual"));
        qualification = cleanQual(rawQual);
        description = first(value(json, "desc"), pdf == null ? "" : value(pdf, "desc"));
        venue = first(value(json, "venue"), value(json, "location"));
        experience = value(json, "exp");
        String minAge = value(json, "minAge");
        String maxAge = first(value(json, "maxAge"), pdf == null ? "" : value(pdf, "age"));
        age = minAge.isEmpty() ? maxAge : minAge + (maxAge.isEmpty() ? "" : " – " + maxAge);
        selection = pdf == null ? "" : value(pdf, "selection");
        String rawFees = value(json, "fees");
        fees = rawFees.isEmpty() && pdf != null ? value(pdf, "fee") : rawFees;
        vacancies = value(json, "vacancies");
        StringBuilder tags = new StringBuilder();
        JSONArray array = json.optJSONArray("tags");
        if (array != null) for (int i = 0; i < array.length(); i++) tags.append(' ').append(array.optString(i));
        searchText = (title + ' ' + source + ' ' + level + ' ' + kind + ' ' + department + ' ' + state + ' ' + district + ' ' + category + tags).toLowerCase(Locale.ROOT);
    }

    private static String cleanTitle(String raw) {
        if (raw == null || raw.isEmpty()) return "";
        String t = raw;
        for (int i = 0; i < 3; i++) {
            String before = t;
            t = DATE_PREFIX.matcher(t).replaceFirst("");
            t = SERIAL_PREFIX.matcher(t).replaceFirst("");
            t = DATE_SUFFIX_NEW.matcher(t).replaceFirst("");
            t = DATE_SUFFIX.matcher(t).replaceFirst("");
            t = TIMESTAMP_SUFFIX.matcher(t).replaceFirst("");
            t = PDF_SUFFIX.matcher(t).replaceFirst("");
            t = PAREN_NUM.matcher(t).replaceFirst("");
            t = UNDERSCORE_NUM.matcher(t).replaceFirst("");
            t = REG_TAIL.matcher(t).replaceFirst("");
            t = OPEN_PAREN.matcher(t).replaceFirst("");
            t = TRIM_EDGES.matcher(t).replaceAll("");
            if (t.equals(before)) break;
        }
        t = t.replaceAll("\\s+", " ").trim();
        return t.isEmpty() ? raw.trim() : t;
    }

    private static String cleanQual(String q) {
        if (q == null || q.isEmpty()) return "";
        if (BAD_QUAL.matcher(q).find()) return "";
        return q;
    }
    static JobItem from(JSONObject json) { return new JobItem(json); }
    String organisation() { return source.isEmpty() ? department : source.replace('-', ' '); }
    String location() {
        if (!district.isEmpty() && !state.isEmpty()) return district + ", " + state;
        if (!state.isEmpty()) return state;
        return level.equals("central") ? "All India" : "Location not stated";
    }
    String dateLabel() { return lastDate.isEmpty() ? (date.isEmpty() ? "Date not stated" : "Published: " + date) : "Last date: " + lastDate; }
    boolean isPrivate() { return level.equals("private") || kind.equals("private"); }
    private static String first(String one, String two) { return one.isEmpty() ? two : one; }
    private static String value(JSONObject json, String key) {
        Object value = json.opt(key);
        if (value == null || value == JSONObject.NULL) return "";
        return String.valueOf(value).replace("{", "").replace("}", "").replace("\"", "").trim();
    }
}
