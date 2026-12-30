package in.rojgarnest.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;
import java.util.regex.Pattern;

final class JobItem {
    final String title, source, level, kind, department, state, district, date, lastDate, salary, url, apply, category, searchText;
    final String vacancies, qualification, description, venue, experience, age, selection, fees;
    final String postName, pdfLocation, applicationMode, applicationFee;
    final boolean isPdf;
    final JSONArray postDetails;

    private static final Pattern DATE_PREFIX = Pattern.compile("^\\d{1,2}(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern SERIAL_PREFIX = Pattern.compile("^\\d{1,2}\\s+\\d+\\s+");
    private static final Pattern NUMBERED_PREFIX = Pattern.compile("^\\d{1,2}\\s+(?=(?:VACC?ANC|NOTIFICATION|RECRUIT|FILLING|DOWNLOAD|EXTENSION|ENGAGEMENT|INVIT|PUBLIC))", Pattern.CASE_INSENSITIVE);
    private static final Pattern DATE_SUFFIX_NEW = Pattern.compile("(?:Reg)?NEW\\s*\\d{1,2}\\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*\\d{2,4}\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern DATE_SUFFIX = Pattern.compile("\\)?\\d{1,2}\\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*\\d{2,4}\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern TIMESTAMPS = Pattern.compile("\\s*-?\\s*\\d{1,2}-\\d{1,2}-\\d{4}\\s+\\d{1,2}:\\d{2}:\\d{2}\\s*");
    private static final Pattern ACTION_TAIL = Pattern.compile("\\s*(?:View\\s*Apply|Click\\s*Here)\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern FILE_SIZE = Pattern.compile("\\s*\\(?\\d+(?:\\.\\d+)?\\s*(?:KB|MB)\\)?\\s*(?:\\(?\\s*(?:NEW|PDF)[^)]*\\)?\\s*)*", Pattern.CASE_INSENSITIVE);
    private static final Pattern DL_AD = Pattern.compile("\\s*Download\\s+Advertisement\\.?\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern APPLY_ONLINE = Pattern.compile("\\s*APPLY\\s+ONLINE\\s*(?:\\([^)]*\\))?\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern CLICK_FOR = Pattern.compile("\\s*Click\\s+(?:for|here\\s+to)\\s+(?:Notification|register|login|apply)\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern LOGIN_APPLY = Pattern.compile("\\s*Login\\s+to\\s+apply\\.?\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern NEW_TAG = Pattern.compile("\\s*\\(NEW\\)\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern FORM_NAME = Pattern.compile("\\s*(?:CTC\\s+NEGOTIATION\\s+FORM|BIODATA)\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern CONCAT_NOTICE = Pattern.compile("\\s*Notice\\s*[-_]?\\s*\\d+[^.!?]*", Pattern.CASE_INSENSITIVE);
    private static final Pattern PDF_SUFFIX = Pattern.compile("\\.?PDF$", Pattern.CASE_INSENSITIVE);
    private static final Pattern PAREN_NUM = Pattern.compile("\\s*\\(\\d+\\)\\s*$");
    private static final Pattern KOTAK_CODE = Pattern.compile("_[A-Z][^_]*_\\d{3,}_\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern LOC_SUFFIX = Pattern.compile("_(?:Ban|IN|MH|KL|GJ|TN|KA|DL|WB|HR|AP|RJ|UP|PB|MP|CH)\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern UNDERSCORE_NUM = Pattern.compile("\\s*_\\d+\\s*$");
    private static final Pattern URL_FRAG = Pattern.compile("^/?\\w+\\s+(?:and\\s+)?(?=Notice|[A-Z]{2})", Pattern.CASE_INSENSITIVE);
    private static final Pattern LEAD_PUNCT = Pattern.compile("^[,;:\\s/]+");
    private static final Pattern ORPHAN_PREP = Pattern.compile("^(?:of|as)\\s+(?=\\d|[A-Z]{2,}|\")", Pattern.CASE_INSENSITIVE);
    private static final Pattern ADV_PREFIX = Pattern.compile("^(?:Detailed\\s+)?Advertisement\\.?\\s*", Pattern.CASE_INSENSITIVE);
    private static final Pattern APP_FORM = Pattern.compile("^Application\\s+Form\\s*&\\s*Fee\\s+payment\\s+Challan\\s+of\\s+", Pattern.CASE_INSENSITIVE);
    private static final Pattern LONE_LANG = Pattern.compile("^(?:English|Hindi)\\s*$", Pattern.CASE_INSENSITIVE);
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
        postName = pdf != null ? value(pdf, "postName") : "";
        pdfLocation = pdf != null ? value(pdf, "location") : "";
        applicationMode = pdf != null ? value(pdf, "mode") : "";
        applicationFee = pdf != null ? value(pdf, "fee") : "";
        postDetails = pdf != null ? pdf.optJSONArray("postDetails") : null;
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
            t = NUMBERED_PREFIX.matcher(t).replaceFirst("");
            t = DATE_SUFFIX_NEW.matcher(t).replaceFirst("");
            t = DATE_SUFFIX.matcher(t).replaceFirst("");
            t = TIMESTAMPS.matcher(t).replaceAll("");
            t = ACTION_TAIL.matcher(t).replaceFirst("");
            t = FILE_SIZE.matcher(t).replaceAll("");
            t = DL_AD.matcher(t).replaceAll("");
            t = APPLY_ONLINE.matcher(t).replaceAll("");
            t = CLICK_FOR.matcher(t).replaceAll("");
            t = LOGIN_APPLY.matcher(t).replaceAll("");
            t = NEW_TAG.matcher(t).replaceAll("");
            t = FORM_NAME.matcher(t).replaceAll("");
            t = CONCAT_NOTICE.matcher(t).replaceAll("");
            t = PDF_SUFFIX.matcher(t).replaceFirst("");
            t = PAREN_NUM.matcher(t).replaceFirst("");
            t = KOTAK_CODE.matcher(t).replaceFirst("");
            t = LOC_SUFFIX.matcher(t).replaceFirst("");
            t = UNDERSCORE_NUM.matcher(t).replaceFirst("");
            t = URL_FRAG.matcher(t).replaceFirst("");
            t = LEAD_PUNCT.matcher(t).replaceFirst("");
            t = ORPHAN_PREP.matcher(t).replaceFirst("");
            t = ADV_PREFIX.matcher(t).replaceFirst("");
            t = APP_FORM.matcher(t).replaceFirst("");
            t = LONE_LANG.matcher(t).replaceFirst("");
            t = REG_TAIL.matcher(t).replaceFirst("");
            t = OPEN_PAREN.matcher(t).replaceFirst("");
            t = TRIM_EDGES.matcher(t).replaceAll("");
            if (t.equals(before)) break;
        }
        t = t.replaceAll("\\s+", " ").trim();
        if (t.length() > 120) {
            int cut = t.lastIndexOf(' ', 120);
            t = (cut > 40 ? t.substring(0, cut) : t.substring(0, 120)).replaceAll("[\\s,\\-–]+$", "");
        }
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
