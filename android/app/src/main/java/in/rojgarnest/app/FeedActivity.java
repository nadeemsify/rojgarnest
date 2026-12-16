package in.rojgarnest.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.button.MaterialButton;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class FeedActivity extends AppCompatActivity {
    public static final String EXTRA_MODE = "mode";
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private LinearLayout container;
    private View progress;
    private String currentMode;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_feed);
        currentMode = getIntent().getStringExtra(EXTRA_MODE);
        if (currentMode == null) currentMode = "admissions";
        MaterialToolbar toolbar = findViewById(R.id.feedToolbar);
        toolbar.setNavigationOnClickListener(v -> finish());
        toolbar.setTitle(titleFor(currentMode));
        container = findViewById(R.id.feedContainer);
        progress = findViewById(R.id.feedProgress);
        TextView disclaimer = findViewById(R.id.feedDisclaimer);
        if (currentMode.equals("study")) {
            disclaimer.setText(R.string.disclaimer_study);
            disclaimer.setVisibility(View.VISIBLE);
        }
        load(currentMode);
    }

    private String titleFor(String mode) {
        if (mode.equals("affairs")) return getString(R.string.current_affairs);
        if (mode.equals("mock")) return getString(R.string.mock_tests);
        if (mode.equals("study")) return getString(R.string.study_material);
        return getString(R.string.admissions);
    }

    private void load(String mode) {
        if (mode.equals("mock")) {
            progress.setVisibility(View.GONE);
            renderMockHub();
            return;
        }
        if (mode.equals("study")) {
            progress.setVisibility(View.GONE);
            renderStudyMaterial();
            return;
        }
        executor.execute(() -> {
            List<Entry> entries = new ArrayList<>();
            try {
                JSONObject root = new JSONObject(download("https://www.rojgarnest.in/data/" + (mode.equals("affairs") ? "affairs" : "admissions") + ".json"));
                JSONArray array = root.optJSONArray(mode.equals("affairs") ? "headlines" : "items");
                if (array != null)
                    for (int i = 0; i < Math.min(array.length(), 100); i++) {
                        JSONObject item = array.getJSONObject(i);
                        if (mode.equals("affairs"))
                            entries.add(new Entry(item.optString("t"), item.optString("src"), compactDate(item.optString("at")), item.optString("u")));
                        else
                            entries.add(new Entry(item.optString("title"), item.optString("srcName"), compactDate(item.optString("date")), item.optString("url")));
                    }
            } catch (Exception exception) {
                entries.clear();
            }
            main.post(() -> render(entries));
        });
    }

    private void render(List<Entry> entries) {
        progress.setVisibility(View.GONE);
        container.removeAllViews();
        if (entries.isEmpty()) {
            TextView empty = new TextView(this);
            empty.setText(R.string.feed_unavailable);
            empty.setTextSize(16);
            empty.setPadding(32, 64, 32, 32);
            container.addView(empty);
            return;
        }
        LayoutInflater inflater = LayoutInflater.from(this);
        for (Entry entry : entries) {
            View card = inflater.inflate(R.layout.item_feed, container, false);
            ((TextView) card.findViewById(R.id.feedTitle)).setText(entry.title);
            ((TextView) card.findViewById(R.id.feedSubtitle)).setText(getString(R.string.feed_source_date, entry.source, entry.date));
            MaterialButton open = card.findViewById(R.id.feedOpen);
            if (currentMode.equals("affairs")) {
                open.setText(R.string.read_more);
                open.setOnClickListener(v -> showAffairDetail(entry));
            } else {
                open.setOnClickListener(v -> openExternal(entry.url));
            }
            container.addView(card);
        }
    }

    private void showAffairDetail(Entry entry) {
        BottomSheetDialog dialog = new BottomSheetDialog(this);
        View sheet = LayoutInflater.from(this).inflate(R.layout.sheet_affair_detail, findViewById(android.R.id.content), false);
        ((TextView) sheet.findViewById(R.id.affairTitle)).setText(entry.title);
        ((TextView) sheet.findViewById(R.id.affairSource)).setText(entry.source);
        ((TextView) sheet.findViewById(R.id.affairDate)).setText(entry.date);
        MaterialButton sourceBtn = sheet.findViewById(R.id.affairSourceButton);
        if (entry.url != null && !entry.url.isEmpty()) {
            sourceBtn.setOnClickListener(v -> openExternal(entry.url));
        } else {
            sourceBtn.setVisibility(View.GONE);
        }
        dialog.setContentView(sheet);
        dialog.show();
    }

    private void renderMockHub() {
        container.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);
        String[] names = {getString(R.string.mock_gk), getString(R.string.mock_math), getString(R.string.mock_reasoning), getString(R.string.mock_english), getString(R.string.mock_computer)};
        String[] descs = {getString(R.string.mock_gk_desc), getString(R.string.mock_math_desc), getString(R.string.mock_reasoning_desc), getString(R.string.mock_english_desc), getString(R.string.mock_computer_desc)};
        String[] keys = {"gk", "math", "reasoning", "english", "computer"};
        for (int i = 0; i < names.length; i++) {
            View card = inflater.inflate(R.layout.item_feed, container, false);
            ((TextView) card.findViewById(R.id.feedTitle)).setText(names[i]);
            ((TextView) card.findViewById(R.id.feedSubtitle)).setText(descs[i]);
            MaterialButton open = card.findViewById(R.id.feedOpen);
            open.setText(R.string.start_test);
            final String key = keys[i];
            open.setOnClickListener(v -> {
                Intent intent = new Intent(this, MockTestActivity.class);
                intent.putExtra(MockTestActivity.EXTRA_CATEGORY, key);
                startActivity(intent);
            });
            container.addView(card);
        }
    }

    private void renderStudyMaterial() {
        container.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);
        String[][] materials = {
                {"NCERT Textbooks", "Class 1–12 ki free PDF kitabein — UPSC, SSC, state exams ka base", "https://ncert.nic.in/textbook.php"},
                {"CBSE Curriculum 2026–27", "Class 9–12 ka official subject-wise syllabus", "https://cbseacademic.nic.in/curriculum_2027.html"},
                {"CBSE Resources — Class 3–8", "Official free student aur teacher curriculum resources", "https://cbseacademic.nic.in/ct-ai.html"},
                {"DIKSHA — All State Boards", "State, board, medium, class 1–12 choose karke free content paayein", "https://diksha.gov.in/explore"},
                {"CISCE ICSE Syllabus 2027", "Official ICSE Class 10 subject-wise syllabus", "https://cisce.org/icse-regulations-and-syllabuses-2027/"},
                {"CISCE ISC Syllabus 2027", "Official ISC Class 12 subject-wise syllabus", "https://cisce.org/isc-regulations-and-syllabuses-2027/"},
                {"NIOS Class 10 & 12 Material", "Free secondary aur senior-secondary curriculum material", "https://rcbengaluru.nios.ac.in/senior-secondary-courses-material.html"},
                {"SWAYAM — Free Online Courses", "IITs, IIMs aur central universities ke free courses", "https://swayam.gov.in"},
                {"NPTEL — Engineering Lectures", "IIT ke video lectures — GATE, PSU prep", "https://nptel.ac.in"},
                {"National Digital Library", "Lakhon free books, papers aur exam resources", "https://ndl.iitkgp.ac.in"},
                {"Skill India Digital", "Free skill courses aur certificates", "https://www.skillindiadigital.gov.in"},
                {"MPPSC Syllabus & Old Papers", "Official syllabus aur previous question papers", "https://mppsc.mp.gov.in/Syllabus"},
                {"APSC Previous Papers", "Assam PSC ke question papers, exam-wise", "https://apsc.nic.in/questions_2023.php"},
                {"NIOS Open Schooling", "10th/12th ki open schooling study material", "https://www.nios.ac.in"},
        };
        for (String[] mat : materials) {
            View card = inflater.inflate(R.layout.item_feed, container, false);
            ((TextView) card.findViewById(R.id.feedTitle)).setText(mat[0]);
            ((TextView) card.findViewById(R.id.feedSubtitle)).setText(mat[1]);
            MaterialButton open = card.findViewById(R.id.feedOpen);
            open.setText(R.string.download_open);
            final String url = mat[2];
            open.setOnClickListener(v -> openExternal(url));
            container.addView(card);
        }
    }

    private String download(String address) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(25000);
        connection.setRequestProperty("Accept", "application/json");
        if (connection.getResponseCode() != 200)
            throw new IllegalStateException("HTTP " + connection.getResponseCode());
        StringBuilder value = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) value.append(line);
        } finally {
            connection.disconnect();
        }
        return value.toString();
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, R.string.no_app_for_link, Toast.LENGTH_LONG).show();
        }
    }

    private String compactDate(String value) {
        return value == null || value.isEmpty() ? "" : value.substring(0, Math.min(10, value.length()));
    }

    @Override
    protected void onDestroy() {
        executor.shutdownNow();
        super.onDestroy();
    }

    private static final class Entry {
        final String title, source, date, url;

        Entry(String title, String source, String date, String url) {
            this.title = title;
            this.source = source;
            this.date = date;
            this.url = url;
        }
    }
}
