package in.rojgarnest.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.textfield.TextInputEditText;

public final class ContactActivity extends AppCompatActivity {
    private AutoCompleteTextView categoryDropdown;
    private TextInputEditText nameInput, emailInput, subjectInput, messageInput;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ScreenInsets.install(this, R.layout.activity_contact);
        MaterialToolbar toolbar = findViewById(R.id.contactToolbar);
        toolbar.setNavigationOnClickListener(v -> finish());

        categoryDropdown = findViewById(R.id.contactCategory);
        nameInput = findViewById(R.id.contactName);
        emailInput = findViewById(R.id.contactEmail);
        subjectInput = findViewById(R.id.contactSubject);
        messageInput = findViewById(R.id.contactMessage);

        String[] categories = {
                getString(R.string.contact_cat_job),
                getString(R.string.contact_cat_technical),
                getString(R.string.contact_cat_feedback),
                getString(R.string.contact_cat_partnership),
                getString(R.string.contact_cat_other)
        };
        categoryDropdown.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, categories));

        findViewById(R.id.sendEnquiry).setOnClickListener(v -> sendEnquiry());
    }

    private void sendEnquiry() {
        String name = text(nameInput);
        String email = text(emailInput);
        String subject = text(subjectInput);
        String message = text(messageInput);
        String cat = categoryDropdown.getText() == null ? "" : categoryDropdown.getText().toString().trim();

        if (name.isEmpty() || email.isEmpty() || subject.isEmpty() || message.isEmpty()) {
            Toast.makeText(this, R.string.contact_required, Toast.LENGTH_LONG).show();
            return;
        }
        if (cat.isEmpty()) {
            Toast.makeText(this, R.string.contact_select_category, Toast.LENGTH_LONG).show();
            return;
        }

        String body = "[" + cat + "]\n\nName: " + name + "\nEmail: " + email + "\n\n" + message;
        Intent intent = new Intent(Intent.ACTION_SENDTO);
        intent.setData(Uri.parse("mailto:"));
        intent.putExtra(Intent.EXTRA_EMAIL, new String[]{"contact@rojgarnest.in"});
        intent.putExtra(Intent.EXTRA_SUBJECT, subject);
        intent.putExtra(Intent.EXTRA_TEXT, body);
        try {
            startActivity(Intent.createChooser(intent, getString(R.string.send_enquiry)));
        } catch (Exception exception) {
            Toast.makeText(this, R.string.no_email_app, Toast.LENGTH_LONG).show();
        }
    }

    private String text(TextInputEditText view) {
        return view.getText() == null ? "" : view.getText().toString().trim();
    }
}
