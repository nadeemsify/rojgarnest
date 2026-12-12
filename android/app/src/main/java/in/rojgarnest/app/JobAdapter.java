package in.rojgarnest.app;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.material.button.MaterialButton;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

final class JobAdapter extends RecyclerView.Adapter<JobAdapter.Holder> {
    interface Listener { void onJobClicked(JobItem item); }
    private final List<JobItem> items = new ArrayList<>(); private final Listener listener;
    JobAdapter(Listener listener) { this.listener = listener; }
    void submit(List<JobItem> values) {
        int previous = items.size();
        items.clear();
        if (previous > 0) notifyItemRangeRemoved(0, previous);
        items.addAll(values);
        if (!items.isEmpty()) notifyItemRangeInserted(0, items.size());
    }
    @NonNull @Override public Holder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        return new Holder(LayoutInflater.from(parent.getContext()).inflate(R.layout.item_job, parent, false));
    }
    @Override public void onBindViewHolder(@NonNull Holder holder, int position) { holder.bind(items.get(position)); }
    @Override public int getItemCount() { return items.size(); }
    final class Holder extends RecyclerView.ViewHolder {
        final TextView type, title, organisation, location, date, latestBadge; final MaterialButton details;
        Holder(View view) { super(view); type=view.findViewById(R.id.jobType); title=view.findViewById(R.id.jobTitle); organisation=view.findViewById(R.id.jobOrganisation); location=view.findViewById(R.id.jobLocation); date=view.findViewById(R.id.jobDate); details=view.findViewById(R.id.detailsButton); latestBadge=view.findViewById(R.id.latestBadge); }
        void bind(JobItem item) {
            type.setText(item.isPrivate() ? R.string.private_job : R.string.govt_job);
            type.setBackgroundResource(item.isPrivate() ? R.drawable.badge_private : R.drawable.badge_govt);
            title.setText(item.title); organisation.setText(item.organisation()); location.setText(item.location()); date.setText(item.dateLabel());
            latestBadge.setVisibility(isRecent(item.date) ? View.VISIBLE : View.GONE);
            itemView.setOnClickListener(v -> listener.onJobClicked(item)); details.setOnClickListener(v -> listener.onJobClicked(item));
        }
    }

    private static boolean isRecent(String date) {
        if (date == null || date.isEmpty()) return false;
        try {
            String compact = date.length() > 10 ? date.substring(0, 10) : date;
            long posted = new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).parse(compact).getTime();
            long now = System.currentTimeMillis();
            return posted >= now - 7L * 24 * 60 * 60 * 1000;
        } catch (Exception ignored) { return false; }
    }
}
