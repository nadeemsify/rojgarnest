package in.rojgarnest.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.app.DownloadManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;

import android.widget.PopupMenu;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.button.MaterialButton;
import com.google.android.material.chip.Chip;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.chip.ChipGroup;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends AppCompatActivity implements JobAdapter.Listener {
    private static final String DATA_URL = "https://www.rojgarnest.in/data/jobs.json";
    private String pendingJob = "";
    private BottomSheetDialog currentDetails;
    private final List<JobItem> allJobs = new ArrayList<>();
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private JobAdapter adapter;
    private TextView resultsCount;
    private TextView updateLabel;
    private View progress;
    private View emptyState;
    private String category = "all";
    private String kindFilter = "job";
    private String stateFilter = "all";
    private View searchBar;
    private TextInputEditText jobSearch;
    private AutoCompleteTextView stateDropdown;

    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ScreenInsets.install(this, R.layout.activity_main);
        configureToolbar(); configureJobs(); configureJobFilters(); configureCategories(); configureNavigation();
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { finish(); }
        });
        if (savedInstanceState == null) receiveLink(getIntent());
        else pendingJob = savedInstanceState.getString("pendingJob", "");
        loadJobs(false);
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        out.putString("pendingJob", pendingJob);
        super.onSaveInstanceState(out);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        receiveLink(intent);
        if (!pendingJob.isEmpty() && !openPendingJob(false)) loadJobs(true);
    }

    private void receiveLink(Intent intent) {
        pendingJob = Intent.ACTION_VIEW.equals(intent.getAction()) ? JobLinks.jobId(intent.getDataString()) : "";
    }

    private boolean openPendingJob(boolean finishedLoading) {
        if (pendingJob.isEmpty() || isFinishing() || isDestroyed()) return false;
        for (JobItem item : allJobs) {
            if (!pendingJob.equals(item.id)) continue;
            pendingJob = "";
            onJobClicked(item);
            return true;
        }
        if (finishedLoading) {
            pendingJob = "";
            Toast.makeText(this, R.string.unavailable_job, Toast.LENGTH_LONG).show();
        }
        return false;
    }

    private void configureToolbar() {
        MaterialToolbar toolbar = findViewById(R.id.topAppBar);
        toolbar.setOnMenuItemClickListener(item -> {
            if (item.getItemId() == R.id.action_updates) { kindFilter = "admit"; category = "all"; checkChip(R.id.categoryAll); applyFilters(); return true; }
            if (item.getItemId() == R.id.action_refresh) { loadJobs(true); return true; }
            if (item.getItemId() == R.id.action_privacy) { showPrivacy(); return true; }
            return false;
        });
    }

    private void configureJobs() {
        progress = findViewById(R.id.progressBar); emptyState = findViewById(R.id.emptyState);
        resultsCount = findViewById(R.id.resultsCount); updateLabel = findViewById(R.id.updateLabel);
        RecyclerView list = findViewById(R.id.jobsList);
        list.setLayoutManager(new LinearLayoutManager(this)); list.setHasFixedSize(true);
        adapter = new JobAdapter(this); list.setAdapter(adapter);
        findViewById(R.id.retryButton).setOnClickListener(view -> loadJobs(true));
    }

    private void configureCategories() {
        int[] ids = { R.id.categoryAll, R.id.categoryGovt, R.id.categoryPrivate, R.id.categorySsc,
            R.id.categoryBank, R.id.categoryRailway, R.id.categoryPolice, R.id.categoryTeacher };
        String[] values = { "all", "govt", "private", "ssc", "bank", "railway", "police", "teacher" };
        for (int i = 0; i < ids.length; i++) {
            final String value = values[i];
            ((Chip) findViewById(ids[i])).setOnClickListener(view -> { category = value; applyFilters(); });
        }
    }

    private void configureJobFilters() {
        searchBar = findViewById(R.id.searchBar);
        jobSearch = findViewById(R.id.jobSearchInput);
        stateDropdown = findViewById(R.id.stateDropdown);
        jobSearch.addTextChangedListener(new SimpleTextWatcher(this::applyFilters));
        stateDropdown.setOnItemClickListener((parent, view, position, id) -> {
            String selected = String.valueOf(parent.getItemAtPosition(position));
            stateFilter = selected.equals(getString(R.string.all_india)) ? "all" : selected.toLowerCase(Locale.ROOT);
            applyFilters();
        });
    }

    private void configureNavigation() {
        BottomNavigationView navigation = findViewById(R.id.bottomNavigation);
        navigation.setOnItemSelectedListener(item -> {
            int id = item.getItemId();
            if (id == R.id.nav_home) { hideSearch(); kindFilter = "job"; category = "all"; checkChip(R.id.categoryAll); applyFilters(); return true; }
            if (id == R.id.nav_jobs) { hideSearch(); kindFilter = "job"; category = "govt"; checkChip(R.id.categoryGovt); applyFilters(); return true; }
            if (id == R.id.nav_search) { showSearch(); kindFilter = "all"; category = "all"; checkChip(R.id.categoryAll); applyFilters(); return true; }
            if (id == R.id.nav_resume) { hideSearch(); startActivity(new Intent(this, ResumeActivity.class)); return true; }
            if (id == R.id.nav_more) { hideSearch(); showMoreMenu(navigation.findViewById(id)); return true; }
            return false;
        });
    }

    private void checkChip(int id) { ((Chip) findViewById(id)).setChecked(true); }

    private void showSearch() {
        searchBar.setVisibility(View.VISIBLE);
        jobSearch.requestFocus();
        ((android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(jobSearch, 0);
    }

    private void hideSearch() {
        searchBar.setVisibility(View.GONE);
        if (jobSearch.getText() != null) jobSearch.getText().clear();
    }

    private void showMoreMenu(View anchor) {
        PopupMenu menu = new PopupMenu(this, anchor);
        addKind(menu, "Admit Cards", "admit"); addKind(menu, "Results", "result");
        addKind(menu, "Answer Keys", "answerkey");
        addFeed(menu, getString(R.string.study_material), "study");
        addFeed(menu, getString(R.string.mock_tests), "mock");
        addFeed(menu, getString(R.string.current_affairs), "affairs");
        addFeed(menu, "Admissions", "admissions");
        addTravel(menu, getString(R.string.railway_enquiry), "railway");
        addTravel(menu, getString(R.string.flight_enquiry), "flight");
        menu.getMenu().add(getString(R.string.contact_title)).setOnMenuItemClickListener(item -> {
            startActivity(new Intent(this, ContactActivity.class)); return true;
        });
        menu.show();
    }

    private void addKind(PopupMenu menu, String title, String kind) {
        menu.getMenu().add(title).setOnMenuItemClickListener(item -> {
            kindFilter = kind; category = "all"; checkChip(R.id.categoryAll); applyFilters();
            resultsCount.setContentDescription(title); return true;
        });
    }

    private void addFeed(PopupMenu menu, String title, String mode) {
        menu.getMenu().add(title).setOnMenuItemClickListener(item -> {
            Intent intent = new Intent(this, FeedActivity.class); intent.putExtra(FeedActivity.EXTRA_MODE, mode); startActivity(intent); return true;
        });
    }

    private void addTravel(PopupMenu menu, String title, String mode) {
        menu.getMenu().add(title).setOnMenuItemClickListener(item -> {
            Intent intent = new Intent(this, RailwayActivity.class);
            intent.putExtra(RailwayActivity.EXTRA_MODE, mode);
            startActivity(intent); return true;
        });
    }

    private void loadJobs(boolean forceNetwork) {
        progress.setVisibility(View.VISIBLE); emptyState.setVisibility(View.GONE);
        executor.execute(() -> {
            String json = null; String error = null;
            try { if (forceNetwork || hasNetwork()) json = download(DATA_URL); if (json != null) writeCache(json); }
            catch (Exception exception) { error = exception.getMessage(); }
            if (json == null) try { json = readCache(); } catch (Exception ignored) { }
            String result = json; String message = error;
            main.post(() -> consumeJobs(result, message));
        });
    }

    private void consumeJobs(String json, String error) {
        progress.setVisibility(View.GONE);
        if (json == null) {
            emptyState.setVisibility(View.VISIBLE); resultsCount.setText(R.string.no_jobs_loaded);
            if (error != null) Toast.makeText(this, R.string.offline_message, Toast.LENGTH_LONG).show(); return;
        }
        try {
            JSONObject root = new JSONObject(json); JSONArray items = root.optJSONArray("items"); allJobs.clear();
            if (items != null) for (int i = 0; i < items.length(); i++) {
                JobItem item = JobItem.from(items.getJSONObject(i)); if (!item.title.isEmpty()) allJobs.add(item);
            }
            Collections.sort(allJobs, (a, b) -> b.date.compareTo(a.date));
            updateLabel.setText(getString(R.string.updated_label, humanDate(root.optString("updatedAt")))); applyFilters();
            populateStates();
            openPendingJob(true);
        } catch (Exception exception) { emptyState.setVisibility(View.VISIBLE); resultsCount.setText(R.string.data_error); }
    }

    private void applyFilters() {
        if (adapter == null) return;
        String query = jobSearch == null || jobSearch.getText() == null ? "" : jobSearch.getText().toString().trim().toLowerCase(Locale.ROOT);
        List<JobItem> filtered = new ArrayList<>();
        for (JobItem item : allJobs) {
            if ((!kindFilter.equals("all") && !item.kind.equals(kindFilter)) || !matchesCategory(item) || !matchesState(item) || !item.searchText.contains(query)) continue;
            filtered.add(item); if (filtered.size() == 100) break;
        }
        adapter.submit(filtered); resultsCount.setText(getResources().getQuantityString(R.plurals.jobs_found, filtered.size(), filtered.size()));
        emptyState.setVisibility(filtered.isEmpty() && !allJobs.isEmpty() ? View.VISIBLE : View.GONE);
    }

    private boolean matchesState(JobItem item) {
        return stateFilter.equals("all") || item.state.toLowerCase(Locale.ROOT).equals(stateFilter);
    }

    private void populateStates() {
        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (JobItem item : allJobs) if (!item.state.isEmpty()) unique.add(item.state);
        List<String> states = new ArrayList<>(unique); Collections.sort(states);
        states.add(0, getString(R.string.all_india));
        stateDropdown.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, states));
        if (stateDropdown.getText() == null || stateDropdown.getText().length() == 0) stateDropdown.setText(states.get(0), false);
    }

    private boolean matchesCategory(JobItem item) {
        if (category.equals("all")) return true;
        if (category.equals("private")) return item.isPrivate();
        if (category.equals("govt")) return !item.isPrivate();
        return item.searchText.contains(category);
    }

    @Override public void onJobClicked(JobItem item) {
        if (currentDetails != null) currentDetails.dismiss();
        BottomSheetDialog dialog = new BottomSheetDialog(this);
        currentDetails = dialog;
        dialog.setOnDismissListener(v -> { if (currentDetails == dialog) currentDetails = null; });
        View sheet = LayoutInflater.from(this).inflate(R.layout.sheet_job_detail, findViewById(android.R.id.content), false);
        ((TextView) sheet.findViewById(R.id.detailTitle)).setText(item.title);
        ((TextView) sheet.findViewById(R.id.detailOrganisation)).setText(item.url.isEmpty() ? item.organisation()
                : getString(R.string.job_source, item.organisation(), Uri.parse(item.url).getHost()));
        ((TextView) sheet.findViewById(R.id.detailLocation)).setText(item.location());
        ((TextView) sheet.findViewById(R.id.detailDate)).setText(item.dateLabel());
        ((TextView) sheet.findViewById(R.id.detailSalary)).setText(item.salary.isEmpty() ? getString(R.string.not_stated) : item.salary);
        setDetail(sheet.findViewById(R.id.detailVacancies), R.string.vacancies_label, item.vacancies);
        setDetail(sheet.findViewById(R.id.detailQualification), R.string.qualification_label, item.qualification);
        setDetail(sheet.findViewById(R.id.detailAge), R.string.age_label, item.age);
        setDetail(sheet.findViewById(R.id.detailExperience), R.string.experience_label, item.experience);
        setDetail(sheet.findViewById(R.id.detailFees), R.string.fees_label, item.fees);
        setDetail(sheet.findViewById(R.id.detailSelection), R.string.selection_label, item.selection);
        setDetail(sheet.findViewById(R.id.detailVenue), R.string.venue_label, item.venue);
        setDetail(sheet.findViewById(R.id.detailDescription), R.string.description_label, item.description);
        MaterialButton notification = sheet.findViewById(R.id.notificationButton);
        notification.setEnabled(!item.url.isEmpty()); notification.setOnClickListener(v -> openExternal(item.url));
        MaterialButton download = sheet.findViewById(R.id.downloadButton);
        download.setVisibility(item.isPdf && !item.url.isEmpty() ? View.VISIBLE : View.GONE);
        download.setOnClickListener(v -> downloadNotification(item));
        MaterialButton apply = sheet.findViewById(R.id.applyButton);
        apply.setVisibility(item.apply.isEmpty() ? View.GONE : View.VISIBLE);
        apply.setOnClickListener(v -> openExternal(item.apply));
        dialog.setContentView(sheet); dialog.show();
    }

    private void setDetail(TextView view, int label, String value) {
        if (value == null || value.isEmpty()) { view.setVisibility(View.GONE); return; }
        view.setText(getString(label, value)); view.setVisibility(View.VISIBLE);
    }

    private void downloadNotification(JobItem item) {
        if (android.os.Build.VERSION.SDK_INT < 29 || !item.url.startsWith("https://")) {
            openExternal(item.url);
            return;
        }
        try {
            String filename = android.webkit.URLUtil.guessFileName(item.url, null, "application/pdf");
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(item.url));
            request.setTitle(filename); request.setDescription(getString(R.string.downloading_notification));
            request.setMimeType("application/pdf");
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename);
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
            Toast.makeText(this, R.string.download_started, Toast.LENGTH_SHORT).show();
        } catch (RuntimeException exception) { Toast.makeText(this, R.string.download_failed, Toast.LENGTH_LONG).show(); }
    }

    private void openExternal(String url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
        catch (ActivityNotFoundException exception) { Toast.makeText(this, R.string.no_app_for_link, Toast.LENGTH_LONG).show(); }
    }

    private void showPrivacy() {
        new MaterialAlertDialogBuilder(this)
            .setIcon(R.drawable.ic_privacy)
            .setTitle(R.string.privacy_title)
            .setMessage(R.string.privacy_summary)
            .setNeutralButton(R.string.privacy, (dialog, which) -> openExternal("https://www.rojgarnest.in/privacy.html#android"))
            .setPositiveButton(R.string.close, null)
            .show();
    }

    private String download(String address) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
        connection.setConnectTimeout(15000); connection.setReadTimeout(25000);
        connection.setRequestProperty("Accept", "application/json"); connection.setRequestProperty("User-Agent", "RojgarNestAndroid/1.0");
        if (connection.getResponseCode() != 200) throw new IllegalStateException("HTTP " + connection.getResponseCode());
        StringBuilder content = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8))) {
            String line; while ((line = reader.readLine()) != null) content.append(line);
        } finally { connection.disconnect(); }
        return content.toString();
    }

    private boolean hasNetwork() {
        ConnectivityManager manager = getSystemService(ConnectivityManager.class); Network network = manager.getActiveNetwork();
        NetworkCapabilities capabilities = network == null ? null : manager.getNetworkCapabilities(network);
        return capabilities != null && capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }

    private void writeCache(String json) throws Exception {
        try (OutputStreamWriter writer = new OutputStreamWriter(new FileOutputStream(new File(getFilesDir(), "jobs.json")), StandardCharsets.UTF_8)) { writer.write(json); }
    }

    private String readCache() throws Exception {
        StringBuilder content = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(new FileInputStream(new File(getFilesDir(), "jobs.json")), StandardCharsets.UTF_8))) {
            String line; while ((line = reader.readLine()) != null) content.append(line);
        }
        return content.toString();
    }

    private String humanDate(String value) { return value == null || value.isEmpty() ? getString(R.string.just_now) : value.substring(0, Math.min(10, value.length())); }

    @Override protected void onDestroy() { executor.shutdownNow(); super.onDestroy(); }
}
