package in.rojgarnest.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButton;

public final class RailwayActivity extends AppCompatActivity {
    public static final String EXTRA_MODE = "mode";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ScreenInsets.install(this, R.layout.activity_railway);
        MaterialToolbar toolbar = findViewById(R.id.railwayToolbar);
        toolbar.setNavigationOnClickListener(v -> finish());

        String mode = getIntent().getStringExtra(EXTRA_MODE);
        if (mode == null) mode = "railway";
        toolbar.setTitle(mode.equals("flight") ? getString(R.string.flight_enquiry) : getString(R.string.railway_enquiry));

        LinearLayout container = findViewById(R.id.railwayContainer);
        if (mode.equals("flight")) {
            addServiceCard(container, getString(R.string.flight_status), getString(R.string.flight_status_desc), "https://www.flightradar24.com");
            addServiceCard(container, getString(R.string.airport_info), getString(R.string.airport_info_desc), "https://www.aai.aero/en/airports");
            addServiceCard(container, getString(R.string.dgca_portal), getString(R.string.dgca_portal_desc), "https://www.dgca.gov.in");
            addServiceCard(container, getString(R.string.air_india), getString(R.string.air_india_desc), "https://www.airindia.com");
            addServiceCard(container, getString(R.string.indigo_flights), getString(R.string.indigo_desc), "https://www.goindigo.in");
        } else {
            addServiceCard(container, getString(R.string.pnr_status), getString(R.string.pnr_status_desc), "https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html");
            addServiceCard(container, getString(R.string.live_train), getString(R.string.live_train_desc), "https://enquiry.indianrail.gov.in/ntes/");
            addServiceCard(container, getString(R.string.seat_availability), getString(R.string.seat_availability_desc), "https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html");
            addServiceCard(container, getString(R.string.train_schedule), getString(R.string.train_schedule_desc), "https://enquiry.indianrail.gov.in/ntes/");
            addServiceCard(container, getString(R.string.irctc_booking), getString(R.string.irctc_booking_desc), "https://www.irctc.co.in");
            addServiceCard(container, getString(R.string.fare_enquiry), getString(R.string.fare_enquiry_desc), "https://www.indianrail.gov.in/enquiry/FARE/FareEnquiry.html");
        }
    }

    private void addServiceCard(LinearLayout container, String title, String subtitle, String url) {
        View card = LayoutInflater.from(this).inflate(R.layout.item_feed, container, false);
        ((TextView) card.findViewById(R.id.feedTitle)).setText(title);
        ((TextView) card.findViewById(R.id.feedSubtitle)).setText(subtitle);
        MaterialButton open = card.findViewById(R.id.feedOpen);
        open.setText(R.string.open_official_source);
        open.setOnClickListener(v -> openExternal(url));
        container.addView(card);
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, R.string.no_app_for_link, Toast.LENGTH_LONG).show();
        }
    }
}
