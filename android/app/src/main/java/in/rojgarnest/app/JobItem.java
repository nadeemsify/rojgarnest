package in.rojgarnest.app;

import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Locale;

final class JobItem {
    final String id;
    final String title, source, level, kind, department, state, district, date, lastDate, salary, url, apply, category, searchText;
    final String vacancies, qualification, description, venue, experience, age, selection, fees;
    final boolean isPdf;
    private JobItem(JSONObject json) {
        id = json.optString("id").trim();
        title = json.optString("title").trim(); source = json.optString("source").trim();
        level = json.optString("level").toLowerCase(Locale.ROOT); kind = json.optString("kind").toLowerCase(Locale.ROOT);
        department = json.optString("dept").trim(); state = json.optString("state").trim(); district = json.optString("district").trim();
        date = json.optString("date").trim(); lastDate = json.optString("lastDate").trim();
        JSONObject pdf = json.optJSONObject("pdfInfo"); salary = json.optString("salary", pdf == null ? "" : pdf.optString("pay")).trim();
        url = JobLinks.web(json.optString("url").trim());
        String portal = JobLinks.web(json.optString("apply").trim());
        apply = portal.equals(url) || portal.toLowerCase(Locale.ROOT).matches(".*\\.pdf([?#].*)?") ? "" : portal;
        category = json.optString("cat").trim(); isPdf = json.optBoolean("isPdf") || url.toLowerCase(Locale.ROOT).contains(".pdf");
        vacancies = value(json, "vacancies"); qualification = first(value(json, "qual"), pdf == null ? "" : value(pdf, "qual"));
        description = value(json, "desc"); venue = first(value(json, "venue"), value(json, "location")); experience = value(json, "exp");
        String minAge = value(json, "minAge"), maxAge = first(value(json, "maxAge"), pdf == null ? "" : value(pdf, "age"));
        age = minAge.isEmpty() ? maxAge : minAge + (maxAge.isEmpty() ? "" : " – " + maxAge);
        selection = pdf == null ? "" : value(pdf, "selection"); fees = value(json, "fees");
        StringBuilder tags = new StringBuilder(); JSONArray array = json.optJSONArray("tags");
        if (array != null) for (int i = 0; i < array.length(); i++) tags.append(' ').append(array.optString(i));
        searchText = (title + ' ' + source + ' ' + level + ' ' + kind + ' ' + department + ' ' + state + ' ' + district + ' ' + category + tags).toLowerCase(Locale.ROOT);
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
