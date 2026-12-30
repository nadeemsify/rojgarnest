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
        final TextView title, organisation, qualification, vacancies, date;
        final MaterialButton details;
        Holder(View view) {
            super(view);
            title = view.findViewById(R.id.jobTitle);
            organisation = view.findViewById(R.id.jobOrganisation);
            qualification = view.findViewById(R.id.jobQualification);
            vacancies = view.findViewById(R.id.jobVacancies);
            date = view.findViewById(R.id.jobDate);
            details = view.findViewById(R.id.detailsButton);
        }
        void bind(JobItem item) {
            title.setText(item.postName.isEmpty() ? item.title : item.postName);
            organisation.setText(item.organisation());
            showOrHide(qualification, item.qualification);
            showOrHide(vacancies, item.vacancies);
            date.setText(item.lastDate.isEmpty() ? (item.date.isEmpty() ? "" : item.date) : item.lastDate);
            if (date.getText().length() == 0) ((View) date.getParent()).setVisibility(View.GONE);
            else ((View) date.getParent()).setVisibility(View.VISIBLE);
            itemView.setOnClickListener(v -> listener.onJobClicked(item));
            details.setOnClickListener(v -> listener.onJobClicked(item));
        }

        private void showOrHide(TextView view, String value) {
            View row = (View) view.getParent();
            if (value == null || value.isEmpty()) { row.setVisibility(View.GONE); }
            else { view.setText(value); row.setVisibility(View.VISIBLE); }
        }
    }
}
